from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.recipe import Language, Unit


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class TextRecognitionRequest(Strict):
    text: str = Field(min_length=1, max_length=2000)
    language: Language


class DetectedIngredient(Strict):
    id: UUID | None
    name: str = Field(min_length=1, max_length=120)
    quantity: float | None = Field(gt=0)
    unit: Unit | None
    requires_confirmation: Literal[True]


class RecognitionResponse(Strict):
    ingredients: list[DetectedIngredient]
    warnings: list[str]
