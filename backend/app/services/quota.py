from datetime import datetime, timedelta, timezone

from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import Quota


def now() -> datetime:
    return datetime.now(timezone.utc)


def ensure_quota(db: Session, device_hash: str) -> Quota:
    quota = db.get(Quota, device_hash)
    if quota is None:
        try:
            db.add(Quota(device_hash=device_hash, used=0, window_start=now()))
            db.commit()
        except IntegrityError:  # created by parallel request
            db.rollback()
        quota = db.get(Quota, device_hash)
    return quota


def reset_it_expired(db: Session, device_hash: str) -> None:
    if settings.limit_window_hours <= 0:
        return
    limit_date = now() - timedelta(hours=settings.limit_window_hours)
    db.execute(
        update(Quota)
        .where(Quota.device_hash == device_hash, Quota.window_start <= limit_date)
        .values(used=0, window_start=now())
    )
    db.commit()


def remaining(db: Session, device_hash: str) -> int:
    ensure_quota(db, device_hash)
    reset_it_expired(db, device_hash)
    quota = db.get(Quota, device_hash)
    return max(settings.request_limit - quota.used, 0)


def consume(db: Session, device_hash: str) -> bool:
    ensure_quota(db, device_hash)
    reset_it_expired(db, device_hash)
    result = db.execute(
        update(Quota)
        .where(Quota.device_hash == device_hash, Quota.used < settings.request_limit)
        .values(used=Quota.used + 1)
    )
    db.commit()
    return result.rowcount == 1


def refund(db: Session, device_hash: str) -> None:
    db.execute(
        update(Quota)
        .where(Quota.device_hash == device_hash, Quota.used > 0)
        .values(used=Quota.used - 1)
    )
    db.commit()
