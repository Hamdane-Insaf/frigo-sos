from collections.abc import Sequence

from google import genai
from google.genai import errors, types
from pydantic import BaseModel

from app.ai.exceptions import AIProviderError, AIUnavailable
from app.ai.providers.base_provider import BaseProvider, ImageInput


class GeminiProvider(BaseProvider):

    def __init__(self, api_key: str, model: str):
        if not api_key.strip():
            raise AIUnavailable("AI API key is missing")

        if not model.strip():
            raise AIUnavailable("AI model is missing")

        self._api_key = api_key
        self._model = model

    def generate_json(
        self,
        *,
        prompt: str,
        response_schema: type[BaseModel],
        images: Sequence[ImageInput] = (),
    ) -> str:

        parts = [
            types.Part.from_text(text=prompt)
        ]

        for image_bytes, mime_type in images:
            parts.append(
                types.Part.from_bytes(
                    data=image_bytes,
                    mime_type=mime_type,
                )
            )

        contents = types.Content(
            role="user",
            parts=parts,
        )

        try:
            with genai.Client(
                api_key=self._api_key,
                http_options=types.HttpOptions(
                    timeout=30000,
                    retry_options=types.HttpRetryOptions(
                        attempts=1,
                    ),
                ),
            ) as client:

                response = client.models.generate_content(
                    model=self._model,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=response_schema,
                    ),
                )

                raw_response = response.text

        except errors.APIError as error:

            if error.code in (429, 500, 502, 503, 504):
                raise AIUnavailable(
                    "Gemini service temporarily unavailable"
                ) from None

            raise AIProviderError(
                f"Gemini API error: {error.code}"
            ) from None

        except Exception:
            raise AIProviderError(
                "Gemini request failed"
            ) from None

        if not raw_response or not raw_response.strip():
            raise AIProviderError(
                "Gemini returned an empty response"
            )

        return raw_response