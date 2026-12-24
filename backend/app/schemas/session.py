from uuid import UUID
from pydantic import BaseModel


class SessionCreate(BaseModel):
    device_id: UUID


class QuotaOut(BaseModel):
    remaining: int


class SessionOut(QuotaOut):
    token: str
