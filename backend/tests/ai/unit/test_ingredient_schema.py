import pytest
from pydantic import ValidationError

from app.ai.schemas.ingredient import (
    DetectedIngredient,
    RecognitionResponse,
)


def test_valid_ingredient():
    ingredient = DetectedIngredient(
        id=None,
        name="tomate",
        quantity=3,
        unit="piece",
        requires_confirmation=True,
    )

    assert ingredient.name == "tomate"
    assert ingredient.quantity == 3


def test_unknown_quantity():
    ingredient = DetectedIngredient(
        id=None,
        name="lait",
        quantity=None,
        unit=None,
        requires_confirmation=True,
    )

    assert ingredient.quantity is None


def test_negative_quantity():
    with pytest.raises(ValidationError):
        DetectedIngredient(
            id=None,
            name="tomate",
            quantity=-2,
            unit="piece",
            requires_confirmation=True,
        )


def test_invalid_unit():
    with pytest.raises(ValidationError):
        DetectedIngredient(
            id=None,
            name="lait",
            quantity=1,
            unit="invalid",
            requires_confirmation=True,
        )


def test_quantity_without_unit():
    with pytest.raises(ValidationError):
        DetectedIngredient(
            id=None,
            name="lait",
            quantity=1,
            unit=None,
            requires_confirmation=True,
        )


def test_empty_recognition():
    response = RecognitionResponse(
        ingredients=[],
        warnings=["NO_INGREDIENTS"],
    )

    assert response.ingredients == []
