from app.ai.exceptions import AIProviderError as AIProviderError
from app.ai.exceptions import AIUnavailable as AIUnavailable
from app.ai.pipeline.ingredient_pipeline import IngredientPipeline
from app.ai.providers.gemini_provider import GeminiProvider
from app.ai.services.ingredient_recognition import (
    IngredientRecognitionService,
)
from app.schemas.recipe import Language

def build_pipeline() -> IngredientPipeline:

    from app.core.config import settings

    provider = GeminiProvider(
        api_key=settings.ai_api_key,
        model=settings.ai_model,
    )

    service = IngredientRecognitionService(provider)

    return IngredientPipeline(service)


def parse_text(text: str, language: str) -> dict:
    pipeline = build_pipeline()

    result = pipeline.run_text(
        text=text,
        language=language,
    )

    return result.model_dump(mode="json")


def recognize_images(images: list[tuple[bytes, str]], language: str) -> dict:
    pipeline = build_pipeline()

    result = pipeline.run_images(
        images=images,
        language=language,
    )

    return result.model_dump(mode="json")
