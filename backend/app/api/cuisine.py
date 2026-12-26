from typing import Literal
from fastapi import APIRouter

from app.schemas.cuisine import Cuisine, CuisineItem

router = APIRouter(prefix="/api/cuisines", tags["Référentiels"])

LABELS = {
    Cuisine.moroccan: {"fr": "Marocaine", "ar": "مغربي"},
    Cuisine.spanish: {"fr": "Espagnole", "ar": "إسباني"},
    Cuisine.italian: {"fr": "Italienne", "ar": "إيطالي"},
    Cuisine.french: {"fr": "Française", "ar": "فرنسي"},
    Cuisine.asian: {"fr": "Asiatique", "ar": "آسيوي"},
    Cuisine.lebanese: {"fr": "Libanaise", "ar": "لبناني"},
    Cuisine.other: {"fr": "Autre", "ar": "أخرى"},
}

@router.get("", response_model=list[CuisineItem])
def list_cuisines(langue: Literal["fr", "ar"] = "fr"):
    return [
        CuisineItem(code=code, label=labels[langue])
        for code, labels in LABELS.items()
    ]
