from uuid import uuid4

import pytest

from app.api import ingredients as api

PHOTOS = "/api/ai/ingredients/recognize"
JPEG = b"\xff\xd8\xffabc"


@pytest.fixture
def headers(client):
    r = client.post("/api/sessions", json={"device_id": str(uuid4())})
    return {"Authorization": f"Bearer {r.json()['token']}"}


def verifier_erreur(reponse, statut, code):
    assert reponse.status_code == statut
    erreur = reponse.json()["error"]
    assert erreur["code"] == code
    assert erreur["request_id"].startswith("req-")


def demande(**changes):
    return {
        "ingredients": [{"id": None, "name": "oeuf", "quantity": 2,
                         "unit": "piece", "expiry_date": None}],
        "max_duration_minutes": 30, "servings": 2,
        "excluded_allergens": [], "language": "fr",
    } | changes


@pytest.mark.parametrize("url", [
    "/api/cuisines?langue=en",
    "/api/conseil-du-jour?langue=en",
    "/api/recipes?page=0",
])
def test_parametre_invalide(client, url):
    verifier_erreur(client.get(url), 422, "VALIDATION_ERROR")


def test_recette_introuvable(client):
    reponse = client.get(f"/api/recipes/{uuid4()}")
    verifier_erreur(reponse, 404, "NOT_FOUND")


def test_budget_incoherent(client, headers):
    corps = demande(budget={"min_mad": 50, "max_mad": 10})
    reponse = client.post("/api/recipes/suggestions", json=corps, headers=headers)
    verifier_erreur(reponse, 400, "INVALID_REQUEST")


def test_ni_ia_ni_recette_de_secours(client, headers):
    reponse = client.post("/api/recipes/suggestions", json=demande(), headers=headers)
    verifier_erreur(reponse, 503, "SERVICE_UNAVAILABLE")


def test_texte_sans_ia(client, headers, monkeypatch):
    def ia_indisponible(texte, langue):
        raise api.AIUnavailable()

    # Simulation : le test ne dépend ni de Gemini ni d'une clé
    monkeypatch.setattr(api, "parse_text", ia_indisponible)
    reponse = client.post(
        "/api/ai/ingredients/parse-text",
        json={"text": "2 oeufs", "language": "fr"}, headers=headers,
    )
    verifier_erreur(reponse, 503, "SERVICE_UNAVAILABLE")


@pytest.mark.parametrize("contenu, consentement, nombre, statut, code", [
    (JPEG, "false", 1, 422, "VALIDATION_ERROR"),
    (JPEG, "true", 9, 400, "INVALID_REQUEST"),
    (b"pas une image", "true", 1, 415, "UNSUPPORTED_MEDIA_TYPE"),
    (JPEG + b"0" * (5 * 1024 * 1024), "true", 1, 413, "FILE_TOO_LARGE"),
])
def test_photo_refusee(client, headers, contenu, consentement, nombre, statut, code):
    fichiers = [("images", (f"photo{i}.jpg", contenu)) for i in range(nombre)]
    reponse = client.post(
        PHOTOS, headers=headers, data={"consent": consentement}, files=fichiers
    )
    verifier_erreur(reponse, statut, code)