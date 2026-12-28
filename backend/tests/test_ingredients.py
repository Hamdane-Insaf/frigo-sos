from uuid import uuid4

import pytest

from app.ai.ingredients import AIProviderError
from app.api import ingredients as api
from app.core.config import settings

TEXTE = "/api/ai/ingredients/parse-text"
PHOTOS = "/api/ai/ingredients/recognize"
DEMANDE = {"text": "2 oeufs", "language": "fr"}
JPEG = b"\xff\xd8\xffabc"
REPONSE = {
    "ingredients": [{"id": None, "name": "oeuf", "quantity": 2, "unit": "piece",
                     "requires_confirmation": True}],
    "warnings": [],
}


@pytest.fixture
def headers(client):
    r = client.post("/api/sessions", json={"device_id": str(uuid4())})
    return {"Authorization": f"Bearer {r.json()['token']}"}


def restant(client, headers):
    return client.get("/api/sessions/me", headers=headers).json()["remaining"]


def test_texte_sans_session(client):
    assert client.post(TEXTE, json=DEMANDE).status_code == 401


def test_texte_reconnu(client, headers, monkeypatch):
    monkeypatch.setattr(api, "parse_text", lambda texte, langue: REPONSE)
    r = client.post(TEXTE, json=DEMANDE, headers=headers)
    assert r.status_code == 200
    assert r.json() == REPONSE
    assert restant(client, headers) == 4  # une requête débitée


@pytest.mark.parametrize("type_fichier, contenu", [
    ("image/jpeg", JPEG),
    ("image/png", b"\x89PNG\r\n\x1a\nabc"),
    ("image/webp", b"RIFF0000WEBPabc"),
])
def test_photo_reconnue(client, headers, monkeypatch, type_fichier, contenu):
    recus = []

    def fausse_ia(images, langue):
        recus.extend(images)
        return REPONSE

    monkeypatch.setattr(api, "recognize_images", fausse_ia)
    r = client.post(PHOTOS, headers=headers, data={"consent": "true"},
                    files=[("images", ("photo", contenu))])
    assert r.status_code == 200
    assert recus == [(contenu, type_fichier)]


@pytest.mark.parametrize("cas", ["panne", "reponse_invalide"])
def test_erreur_ia_ne_debite_pas(client, headers, monkeypatch, cas):
    def fausse_ia(texte, langue):
        if cas == "panne":
            raise AIProviderError()
        return {"inattendu": True}

    monkeypatch.setattr(api, "parse_text", fausse_ia)
    r = client.post(TEXTE, json=DEMANDE, headers=headers)
    assert r.status_code == 502
    assert restant(client, headers) == 5


def test_quota_epuise(client, headers, monkeypatch):
    monkeypatch.setattr(settings, "request_limit", 1)
    monkeypatch.setattr(api, "parse_text", lambda texte, langue: REPONSE)
    assert client.post(TEXTE, json=DEMANDE, headers=headers).status_code == 200
    assert client.post(TEXTE, json=DEMANDE, headers=headers).status_code == 429