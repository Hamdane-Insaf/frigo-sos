import json

import pytest

from app.ai.exceptions import AIProviderError
from app.ai.pipeline.ingredient_pipeline import IngredientPipeline
from app.ai.providers.base_provider import BaseProvider
from app.ai.services.ingredient_recognition import (
    IngredientRecognitionService,
)
from app.ai.validators.ai_output_validator import validate_recognition


class FakeProvider(BaseProvider):

    def __init__(self, response):
        self.response = response
        self.received_images = []

    def generate_json(
        self,
        *,
        prompt,
        response_schema,
        images=(),
    ):
        self.received_images = list(images)

        return self.response


def create_pipeline(response):

    provider = FakeProvider(
        json.dumps(response)
    )

    service = IngredientRecognitionService(provider)

    return IngredientPipeline(service), provider


def test_text_recognition():

    pipeline, _ = create_pipeline({
        "ingredients": [
            {
                "name": "tomate",
                "quantity": 3,
                "unit": "piece",
            }
        ],
        "warnings": [],
    })

    result = pipeline.run_text(
        text="3 tomates",
        language="fr",
    )

    ingredient = result.ingredients[0]

    assert ingredient.name == "tomate"
    assert ingredient.quantity == 3
    assert ingredient.requires_confirmation is True
    assert ingredient.id is None


def test_image_recognition():

    pipeline, provider = create_pipeline({
        "ingredients": [
            {
                "name": "lait",
                "quantity": None,
                "unit": None,
            }
        ],
        "warnings": [],
    })

    images = [
        (b"fake-image", "image/jpeg")
    ]

    result = pipeline.run_images(
        images=images,
        language="fr",
    )

    assert result.ingredients[0].name == "lait"
    assert provider.received_images == images


def test_duplicate_ingredients():

    pipeline, _ = create_pipeline({
        "ingredients": [
            {
                "name": "Tomate",
                "quantity": 3,
                "unit": "piece",
            },
            {
                "name": "tomates",
                "quantity": 3,
                "unit": "piece",
            },
        ],
        "warnings": [],
    })

    result = pipeline.run_text(
        text="tomates",
        language="fr",
    )

    assert len(result.ingredients) == 1
    assert result.ingredients[0].quantity == 3


def test_conflicting_quantities():

    pipeline, _ = create_pipeline({
        "ingredients": [
            {
                "name": "tomate",
                "quantity": 2,
                "unit": "piece",
            },
            {
                "name": "tomates",
                "quantity": 5,
                "unit": "piece",
            },
        ],
        "warnings": [],
    })

    result = pipeline.run_text(
        text="tomates",
        language="fr",
    )

    assert len(result.ingredients) == 1
    assert result.ingredients[0].quantity is None
    assert result.ingredients[0].unit is None


def test_invalid_quantity_is_removed():

    pipeline, _ = create_pipeline({
        "ingredients": [
            {
                "name": "lait",
                "quantity": -2,
                "unit": "l",
            }
        ],
        "warnings": [],
    })

    result = pipeline.run_text(
        text="lait",
        language="fr",
    )

    assert result.ingredients[0].quantity is None
    assert result.ingredients[0].unit is None


def test_empty_recognition():

    pipeline, _ = create_pipeline({
        "ingredients": [],
        "warnings": [],
    })

    result = pipeline.run_text(
        text="aucun ingrédient",
        language="fr",
    )

    assert result.ingredients == []
    assert "NO_INGREDIENTS" in result.warnings


def test_invalid_json():

    with pytest.raises(AIProviderError):
        validate_recognition("invalid JSON")