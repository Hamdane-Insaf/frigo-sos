
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


Unit = Literal["g", "kg", "ml", "l", "piece", "tsp", "tbsp"]

Language = Literal["fr", "ar"]


class DetectedIngredient(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: UUID | None

    name: str = Field(min_length=1, max_length=120)

    quantity: float | None = Field(
        gt=0,
        allow_inf_nan=False
    )

    unit: Unit | None

    requires_confirmation: Literal[True]

    @model_validator(mode="after")
    def validate_quantity_unit(self):
        if (self.quantity is None) != (self.unit is None):
            raise ValueError(
                "Quantity and unit must be provided together"
            )

        return self


class RecognitionResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ingredients: list[DetectedIngredient]

    warnings: list[str]


class TextRecognitionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: str = Field(min_length=1, max_length=2000)

    language: Language
