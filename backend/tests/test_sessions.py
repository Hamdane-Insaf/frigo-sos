from datetime import timedelta
from uuid import uuid4

import pytest

from app.api.deps import sha256
from app.core.config import settings
from app.models import ClientSession, Quota
from app.services import quota


def open_session(client, device_id=None):
    return client.post("/api/sessions", json={"device_id": str(device_id or uuid4())})


def auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"


def test_open_session(client):
    r = open_session(client)
    assert r.status_code == 201
    assert r.json()["remaining"] == 5
    assert r.json()["token"]


@pytest.mark.parametrize("body", [{}, {"device_id": "abc"}, {"device_id": None}])
def test_open_session_invalid_body(client, body):
    assert client.post("/api/sessions", json=body).status_code == 422


def test_secrets_are_stored_hashed(client, db):
    device_id = uuid4()
    token = open_session(client, device_id).json()["token"]
    row = db.get(ClientSession, sha256(token))
    assert row is not None
    assert row.device_hash == sha256(str(device_id))


def test_same_device_has_one_quota(client, db):
    device_id = uuid4()
    first = open_session(client, device_id).json()["token"]
    second = open_session(client, device_id).json()["token"]
    assert first != second
    assert db.query(Quota).count() == 1


def test_me(client):
    token = open_session(client).json()["token"]
    r = client.get("/api/sessions/me", headers=auth(token))
    assert r.status_code == 200
    assert r.json() == {"remaining": 5}


def test_me_without_token(client):
    assert client.get("/api/sessions/me").status_code == 401


def test_me_unknown_token(client):
    assert client.get("/api/sessions/me", headers=auth("faux")).status_code == 401


def test_me_expired_session(client, db):
    token = open_session(client).json()["token"]
    db.get(ClientSession, sha256(token)).expires_at = quota.now() - timedelta(seconds=1)
    db.commit()
    assert client.get("/api/sessions/me", headers=auth(token)).status_code == 401


@pytest.mark.parametrize(
    "used, age_hours, expected",
    [
        (2, 1, 3),   # fenêtre active
        (5, 1, 0),   # limite atteinte
        (9, 1, 0),   # jamais négatif
        (5, 23, 0),  # pas encore expirée
        (5, 25, 5),  # expirée : remise à zéro
    ],
)
def test_quota_window(db, used, age_hours, expected):
    start = quota.now() - timedelta(hours=age_hours)
    db.add(Quota(device_hash="d", used=used, window_start=start))
    db.commit()
    assert quota.remaining(db, "d") == expected


def test_no_reset_when_window_disabled(db, monkeypatch):
    monkeypatch.setattr(settings, "limit_window_hours", 0)
    start = quota.now() - timedelta(days=30)
    db.add(Quota(device_hash="d", used=5, window_start=start))
    db.commit()
    assert quota.remaining(db, "d") == 0


@pytest.mark.parametrize(
    "origin, allowed",
    [("http://localhost:5173", True), ("http://evil.example", False)],
)
def test_cors(client, origin, allowed):
    r = client.options(
        "/api/sessions",
        headers={"Origin": origin, "Access-Control-Request-Method": "POST"},
    )
    assert (r.headers.get("access-control-allow-origin") == origin) is allowed