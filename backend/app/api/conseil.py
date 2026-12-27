from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.core.database import get_db
from app.models import FicheConseil
from app.schemas.conseil import ConseilCreate, ConseilCreated, ConseilOut

router = APIRouter(prefix="/api/conseil-du-jour", tags=["conseil"])

admin_router = APIRouter(
    prefix="/api/admin/conseils",
    dependencies=[Depends(require_admin)],
    include_in_schema=False,
)


@router.get("", response_model=ConseilOut)
def conseil_du_jour(langue: Literal["fr", "ar"] = "fr", db: Session = Depends(get_db)):
    total = db.scalar(select(func.count()).select_from(FicheConseil))
    if not total:
        raise HTTPException(404, "Aucun conseil disponible")

    fiche = db.scalar(
        select(FicheConseil)
        .order_by(FicheConseil.id)
        .offset(date.today().toordinal() % total)
        .limit(1)
    )

    texte = fiche.texte_francais if langue == "fr" else fiche.texte_arabe
    return ConseilOut(categorie=fiche.categorie, texte=texte)


@admin_router.post("", response_model=ConseilCreated, status_code=201)
def ajouter_conseil(body: ConseilCreate, db: Session = Depends(get_db)):
    fiche = FicheConseil(**body.model_dump())
    db.add(fiche)
    db.commit()
    db.refresh(fiche)
    return ConseilCreated(id=fiche.id)
