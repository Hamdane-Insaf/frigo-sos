from typing import Literal

from pydantic import BaseModel

from app.schemas.recipe import Unit


RecognitionWarning = Literal[
    "BLURRY_IMAGE",
    "UNKNOWN_ITEM",
    "NO_INGREDIENTS",
]


class GeminiIngredient(BaseModel):
    name: str
    quantity: float | None
    unit: Unit | None


class GeminiRecognitionOutput(BaseModel):
    ingredients: list[GeminiIngredient]
    warnings: list[RecognitionWarning]