import hashlib

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import ClientSession
from app.services.quota import now

bearer = HTTPBearer()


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
