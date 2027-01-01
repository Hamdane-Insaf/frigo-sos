from collections.abc import Sequence

from app.ai.providers.base_provider import ImageInput
from app.ai.services.ingredient_recognition import (
    IngredientRecognitionService,
)
from app.ai.validators.ai_output_validator import (
    validate_recognition,
)
from app.schemas.ingredient import (
    RecognitionResponse,
    TextRecognitionRequest,
)
from app.schemas.recipe import Language


class IngredientPipeline:

    def __init__(
        self,
        service: IngredientRecognitionService,
    ):
        self._service = service

    def run_text(
        self,
        text: str,
        language: Language,
    ) -> RecognitionResponse:

        request = TextRecognitionRequest(
            text=text,
            language=language,
        )

        raw_response = self._service.recognize_text(
            text=request.text,
            language=request.language,
        )

        return validate_recognition(raw_response)

    def run_images(
        self,
        images: Sequence[ImageInput],
        language: Language,
    ) -> RecognitionResponse:

        raw_response = self._service.recognize_images(
            images=images,
            language=language,
        )

        return validate_recognition(raw_response)