from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import ValidationError
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.ai.recipes import AIUnavailable, generate_suggestions
from app.api.deps import current_device
from app.core.database import get_db
from app.core.errors import error_response
from app.models import CatalogRecipe
from app.schemas.cuisine import Cuisine
from app.schemas.recipe import (
    Difficulty,
    Language,
    Recipe,
    RecipePage,
    SuggestionRequest,
    SuggestionResponse,
)
from app.services import quota
from app.services.recipes import catalog_suggestions, is_safe

router = APIRouter(prefix="/api/recipes", tags=["recettes"])


@router.get("", response_model=RecipePage)
def list_recipes(
    langue: Language = "fr",
    cuisine: Cuisine | None = None,
    q: str | None = Query(None, max_length=120),
    difficulty: Difficulty | None = None,
    max_duration_minutes: int | None = Query(None, ge=1),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db),
):
    filters = [CatalogRecipe.language == langue]
    if cuisine:
        filters.append(CatalogRecipe.cuisine == cuisine.value)
    if difficulty:
        filters.append(CatalogRecipe.difficulty == difficulty)
    if max_duration_minutes:
        filters.append(CatalogRecipe.duration_minutes <= max_duration_minutes)
    if q:
        filters.append(
            CatalogRecipe.search_text.contains(q.casefold(), autoescape=True)
        )

    total = db.scalar(select(func.count()).select_from(CatalogRecipe).where(*filters))
    rows = db.scalars(
        select(CatalogRecipe)
        .where(*filters)
        .order_by(CatalogRecipe.search_text, CatalogRecipe.id)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return RecipePage(
        items=[r.data for r in rows], page=page, page_size=page_size, total=total
    )


# Doit rester avant /{recipe_id}
@router.get("/discover", response_model=list[Recipe])
def discover(
    langue: Language = "fr",
    cuisine: Cuisine | None = None,
    limit: int = Query(8, ge=1, le=20),
    db: Session = Depends(get_db),
):
    query = select(CatalogRecipe).where(
        CatalogRecipe.language == langue, CatalogRecipe.featured.is_(True)
    )
    if cuisine:
        query = query.where(CatalogRecipe.cuisine == cuisine.value)
    query = query.order_by(CatalogRecipe.id).limit(limit)
    return [r.data for r in db.scalars(query)]


@router.get("/{recipe_id}", response_model=Recipe)
def get_recipe(
    recipe_id: UUID, langue: Literal["fr", "ar"] = "fr", db: Session = Depends(get_db)
):
    row = db.get(CatalogRecipe, (recipe_id, langue))
    if row is None:
        return error_response(404, "NOT_FOUND", "Ressource introuvable.")
    return row.data


@router.post("/suggestions", response_model=SuggestionResponse)
def suggest(
    body: SuggestionRequest,
    device: str = Depends(current_device),
    db: Session = Depends(get_db),
):
    if body.budget and body.budget.max_mad < body.budget.min_mad:
        return error_response(400, "INVALID_REQUEST", "Budget incohérent.")
    if not quota.consume(db, device):
        raise HTTPException(429, "Limite de requêtes atteinte")

    candidates = []
    try:
        candidates = catalog_suggestions(db, body)
        result = SuggestionResponse.model_validate(
            generate_suggestions(body, [c.recipe for c in candidates])
        )
    except AIUnavailable:
        quota.refund(db, device)
        if not candidates:
            return error_response(
                503, "SERVICE_UNAVAILABLE", "Service temporairement indisponible."
            )
        return SuggestionResponse(suggestions=candidates, warnings=["AI_UNAVAILABLE"])
    except ValidationError:
        quota.refund(db, device)
        raise HTTPException(502, "Erreur du fournisseur IA")
    except Exception:
        quota.refund(db, device)
        raise

    safe = [
        s
        for s in result.suggestions
        if is_safe(s.recipe, body) and s.recipe.id not in body.exclude_recipe_ids
    ][: body.limit]
    warnings = result.warnings if safe else [*result.warnings, "NO_MATCH"]
    return SuggestionResponse(suggestions=safe, warnings=warnings)
