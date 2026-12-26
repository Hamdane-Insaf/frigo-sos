import hashlib
import secrets

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer, APIKeyHeader
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models import ClientSession
from app.services.quota import now

bearer = HTTPBearer()
admin_header = APIKeyHeader(name="X-Admin-Key", auto_error=False)


def sha256(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def current_device(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
) -> str:
    device_hash = db.scalar(
        select(ClientSession.device_hash).where(
            ClientSession.token_hash == sha256(credentials.credentials),
            ClientSession.expires_at > now(),
        )
    )
    if device_hash is None:
        raise HTTPException(401, "Session invalide ou expirée")
    return device_hash


def require_admin(key: str | None = Depends(admin_header)) -> None:
    if not settings.admin_api_key:
        raise HTTPException(404, "Not Found")
    if not key or not secrets.compare_digest(
        key.encode(), settings.admin_api_key.encode()
    ):
        raise HTTPException(401, "Clé admin invalide")
