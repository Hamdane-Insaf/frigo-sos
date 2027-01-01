import math
import unicodedata

from pydantic import ValidationError

from app.ai.exceptions import AIProviderError
from app.ai.schemas.ingredient_output import GeminiRecognitionOutput
from app.schemas.ingredient import (
    DetectedIngredient,
    RecognitionResponse,
)


INGREDIENT_ALIASES = {
    "oeufs": "oeuf",
    "tomates": "tomate",
    "carottes": "carotte",
    "oignons": "oignon",
    "pommes de terre": "pomme de terre",
}


def normalize_name(name: str) -> str:
    """Create a comparison key without changing the display name."""

    normalized = unicodedata.normalize(
        "NFKD",
        name.casefold(),
    )

    normalized = "".join(
        char
        for char in normalized
        if not unicodedata.combining(char)
    )

    normalized = normalized.replace("œ", "oe")
    normalized = " ".join(normalized.split())

    return INGREDIENT_ALIASES.get(
        normalized,
        normalized,
    )


def validate_recognition(
    raw_response: str,
) -> RecognitionResponse:

    try:
        output = GeminiRecognitionOutput.model_validate_json(
            raw_response
        )

        unique_ingredients = {}

        for item in output.ingredients:

            name = " ".join(item.name.split())

            if not name:
                continue

            quantity = item.quantity
            unit = item.unit

            if (
                quantity is None
                or unit is None
                or not math.isfinite(quantity)
                or quantity <= 0
            ):
                quantity = None
                unit = None

            ingredient = DetectedIngredient(
                id=None,
                name=name,
                quantity=quantity,
                unit=unit,
                requires_confirmation=True,
            )

            key = normalize_name(name)

            existing = unique_ingredients.get(key)

            if existing is None:
                unique_ingredients[key] = ingredient

            elif (
                existing.quantity != ingredient.quantity
                or existing.unit != ingredient.unit
            ):
                # Conflicting observations: quantity is uncertain.
                unique_ingredients[key] = existing.model_copy(
                    update={
                        "quantity": None,
                        "unit": None,
                    }
                )

        ingredients = list(unique_ingredients.values())

        warnings = list(dict.fromkeys(output.warnings))

        if not ingredients and "NO_INGREDIENTS" not in warnings:
            warnings.append("NO_INGREDIENTS")

        elif ingredients and "NO_INGREDIENTS" in warnings:
            warnings.remove("NO_INGREDIENTS")

        return RecognitionResponse(
            ingredients=ingredients,
            warnings=warnings,
        )

    except ValidationError:
        raise AIProviderError(
            "Invalid ingredient recognition response"
        ) from None