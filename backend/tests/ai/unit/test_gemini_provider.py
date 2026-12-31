from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from google import genai

from app.ai.exceptions import AIProviderError, AIUnavailable
from app.ai.providers.gemini_provider import GeminiProvider
from app.ai.schemas.ingredient_output import GeminiRecognitionOutput


def mock_gemini(monkeypatch, response_text):

    client = MagicMock()
    client.__enter__.return_value = client

    client.models.generate_content.return_value = SimpleNamespace(
        text=response_text
    )

    monkeypatch.setattr(
        genai,
        "Client",
        lambda **kwargs: client,
    )

    return client


def test_missing_api_key():

    with pytest.raises(AIUnavailable):
        GeminiProvider(
            api_key="",
            model="test-model",
        )


def test_missing_model():

    with pytest.raises(AIUnavailable):
        GeminiProvider(
            api_key="fake-key",
            model="",
        )


def test_successful_response(monkeypatch):

    expected = '{"ingredients": [], "warnings": []}'

    client = mock_gemini(
        monkeypatch,
        expected,
    )

    provider = GeminiProvider(
        api_key="fake-key",
        model="test-model",
    )

    result = provider.generate_json(
        prompt="Recognize ingredients",
        response_schema=GeminiRecognitionOutput,
    )

    assert result == expected

    client.models.generate_content.assert_called_once()


def test_empty_response(monkeypatch):

    mock_gemini(
        monkeypatch,
        "",
    )

    provider = GeminiProvider(
        api_key="fake-key",
        model="test-model",
    )

    with pytest.raises(AIProviderError):
        provider.generate_json(
            prompt="Recognize ingredients",
            response_schema=GeminiRecognitionOutput,
        )


def test_provider_error(monkeypatch):

    client = mock_gemini(
        monkeypatch,
        "",
    )

    client.models.generate_content.side_effect = TimeoutError(
        "Request timeout"
    )

    provider = GeminiProvider(
        api_key="fake-key",
        model="test-model",
    )

    with pytest.raises(AIProviderError):
        provider.generate_json(
            prompt="Recognize ingredients",
            response_schema=GeminiRecognitionOutput,
        )