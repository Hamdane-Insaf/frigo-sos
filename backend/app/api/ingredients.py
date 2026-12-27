from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.ai.ingredients import AIProviderError, parse_text, recognize_images
from app.ai.recipes import AIUnavailable
from app.api.deps import current_device
from app.core.database import get_db
from app.core.errors import error_response
from app.schemas.ingredient import RecognitionResponse, TextRecognitionRequest
from app.schemas.recipe import Language
from app.services import quota

router = APIRouter(prefix="/api/ai/ingredients", tags=["IA"])

MAX_SIZE = 5 * 1024 * 1024


def image_type(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


def call_ai(db: Session, device: str, function, *args):
    if not quota.consume(db, device):
        raise HTTPException(429, "Limite de requêtes atteinte")

    success = False
    try:
        result = RecognitionResponse.model_validate(function(*args))
        success = True
        return result
    except AIUnavailable:
        return error_response(
            503, "SERVICE_UNAVAILABLE", "Service temporairement indisponible."
        )
    except (AIProviderError, ValidationError):
        raise HTTPException(502, "Erreur du fournisseur IA")
    finally:
        if not success:  # un échec ne consomme pas le quota
            quota.refund(db, device)


@router.post("/parse-text", response_model=RecognitionResponse)
def parse_ingredients(
    body: TextRecognitionRequest,
    device: str = Depends(current_device),
    db: Session = Depends(get_db),
):
    return call_ai(db, device, parse_text, body.text, body.language)


@router.post("/recognize", response_model=RecognitionResponse)
def recognize(
    images: list[UploadFile] = File(...),
    consent: bool = Form(...),
    language: Language = Form("fr"),
    device: str = Depends(current_device),
    db: Session = Depends(get_db),
):
    if not consent:
        return error_response(422, "VALIDATION_ERROR", "Consentement requis.")
    if len(images) > 8:
        return error_response(400, "INVALID_REQUEST", "8 images maximum.")

    files = []
    for image in images:
        data = image.file.read(MAX_SIZE + 1)
        if len(data) > MAX_SIZE:
            return error_response(413, "FILE_TOO_LARGE", "Fichier trop volumineux.")
        mime = image_type(data)
        if mime is None:
            return error_response(415, "UNSUPPORTED_MEDIA_TYPE", "Format non accepté.")
        files.append((data, mime))

    return call_ai(db, device, recognize_images, files, language)
