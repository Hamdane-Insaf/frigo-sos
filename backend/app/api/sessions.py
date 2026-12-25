import secrets
from datetime import timedelta

from app.services.quota import remaining
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import current_device, sha256
from app.core.config import settings
from app.core.database import get_db
from app.models import ClientSession
from app.schemas.session import QuotaOut, SessionCreate, SessionOut
from app.services import quota

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.post("", response_model=SessionOut, status_code=201)
def open_session(body: SessionCreate, db: Session = Depends(get_db)):
    device_hash = sha256(str(body.device_id))
    token = secrets.token_urlsafe(32)
    left = quota.remaining(db, device_hash)

    db.add(
        ClientSession(
            token_hash=sha256(token),
            device_hash=device_hash,
            expires_at=quota.now() + timedelta(hours=settings.session_hours),
        )
    )
    db.commit()
    return SessionOut(token=token, remaining=left)


@router.get("/me", response_model=QuotaOut)
def my_session(device: str = Depends(current_device), db: Session = Depends(get_db)):
    return QuotaOut(remaining=quota.remaining(db, device))
