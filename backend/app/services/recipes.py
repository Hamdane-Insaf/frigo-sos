from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import CatalogRecipe
from app.schemas.recipe import (
    MissingIngredient,
    Recipe,
    RecipeSuggestion,
    SuggestionRequest,
)


def normalize(name: str) -> str:
    return name.strip().casefold().replace("œ", "oe")


def is_safe(recipe: Recipe, req: SuggestionRequest) -> bool:
    if req.excluded_allergens and (
        not recipe.allergen_information_complete
        or set(recipe.allergens) & set(req.excluded_allergens)
    ):
        return False
    names = [normalize(i.name) for i in recipe.ingredients]
    if any(normalize(a) in n for a in req.aversions if a.strip() for n in names):
        return False
    return (
        recipe.language == req.language
        and recipe.duration_minutes <= req.max_duration_minutes
    )


def match(recipe: Recipe, req: SuggestionRequest) -> RecipeSuggestion:
    stock = {
        normalize(i.name): i
        for i in req.ingredients
        if i.expiry_date is None or i.expiry_date >= date.today()
    }
    required = [i for i in recipe.ingredients if not i.is_optional]
    missing, warnings, covered = [], set(), 0

    for item in required:
        needed = item.quantity_per_serving * req.servings
        owned = stock.get(normalize(item.name))
        if owned is None:
            missing.append(
                MissingIngredient(name=item.name, quantity=needed, unit=item.unit)
            )
        elif owned.quantity is None or owned.unit != item.unit:
            warnings.add("QUANTITY_UNCONFIRMED")
            covered += 1
        elif owned.quantity < needed:
            missing.append(
                MissingIngredient(
                    name=item.name, quantity=needed - owned.quantity, unit=item.unit
                )
            )
        else:
            covered += 1

    if req.budget:
        warnings.add("BUDGET_UNVERIFIED")
    if req.equipment:
        warnings.add("EQUIPMENT_UNVERIFIED")

    score = round(100 * covered / len(required), 1) if required else 100
    return RecipeSuggestion(
        recipe=recipe.model_copy(update={"servings": req.servings}),
        match_score=score,
        missing_ingredients=missing,
        warnings=sorted(warnings),
    )


def catalog_suggestions(db: Session, req: SuggestionRequest) -> list[RecipeSuggestion]:
    # Le catalogue n'indique pas les régimes : on ne peut rien garantir
    if req.diets:
        return []

    query = select(CatalogRecipe).where(
        CatalogRecipe.language == req.language,
        CatalogRecipe.duration_minutes <= req.max_duration_minutes,
        CatalogRecipe.id.not_in(req.exclude_recipe_ids),
    )
    if req.cuisine:
        query = query.where(CatalogRecipe.cuisine == req.cuisine.value)

    results = []
    for row in db.scalars(query):
        recipe = Recipe.model_validate(row.data)
        if not is_safe(recipe, req):
            continue
        suggestion = match(recipe, req)
        if suggestion.missing_ingredients and not req.allow_missing_ingredients:
            continue
        results.append(suggestion)

    results.sort(key=lambda s: s.match_score, reverse=True)
    return results[: req.limit]
