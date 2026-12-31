from collections.abc import Sequence

from app.ai.prompts.ingredient_prompt import (
    build_image_prompt,
    build_text_prompt,
)
from app.ai.providers.base_provider import BaseProvider, ImageInput
from app.ai.schemas.ingredient_output import GeminiRecognitionOutput
from app.schemas.recipe import Language


class IngredientRecognitionService:

    def __init__(self, provider: BaseProvider):
        self._provider = provider

    def recognize_text(
        self,
        text: str,
        language: Language,
    ) -> str:

        prompt = build_text_prompt(
            text=text,
            language=language,
        )

        return self._provider.generate_json(
            prompt=prompt,
            response_schema=GeminiRecognitionOutput,
        )

    def recognize_images(
        self,
        images: Sequence[ImageInput],
        language: Language,
    ) -> str:

        prompt = build_image_prompt(language)

        return self._provider.generate_json(
            prompt=prompt,
            response_schema=GeminiRecognitionOutput,
            images=images,
        )