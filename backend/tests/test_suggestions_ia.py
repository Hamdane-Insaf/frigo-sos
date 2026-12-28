from uuid import uuid4

import pytest

from app.api import recipes as api


@pytest.fixture
def headers(client):
    r = client.post("/api/sessions", json={"device_id": str(uuid4())})
    return {"Authorization": f"Bearer {r.json()['token']}"}


def recette(titre, ingredient="tomate", **changes):
    return {
        "id": str(uuid4()), "title": titre, "description": "Simple",
        "image_url": None, "cuisine": "french", "difficulty": "easy",
        "prep_minutes": 5, "cook_minutes": 10, "duration_minutes": 15,
        "servings": 2,
        "ingredients": [{"id": None, "name": ingredient, "quantity_per_serving": 1,
                         "unit": "piece", "is_optional": False}],
        "steps": [{"position": 1, "instruction": "Cuire", "duration_minutes": 10,
                  "temperature_celsius": None, "timer_enabled": True}],
        "allergens": [], "allergen_information_complete": True,
        "source": "generated", "base_recipe_id": None, "plating_tips": "Servir",
        "safety_warning": "Bien cuire", "language": "fr",
    } | changes


def simuler_ia(monkeypatch, *recettes):
    reponse = {
        "suggestions": [
            {"recipe": r, "match_score": 90, "missing_ingredients": [], "warnings": []}
            for r in recettes
        ],
        "warnings": [],
    }
    monkeypatch.setattr(api, "generate_suggestions", lambda demande, base: reponse)


def proposer(client, headers, **changes):
    demande = {
        "ingredients": [{"id": None, "name": "tomate", "quantity": 4,
                         "unit": "piece", "expiry_date": None}],
        "max_duration_minutes": 30, "servings": 2,
        "excluded_allergens": ["egg"], "language": "fr",
    } | changes
    return client.post("/api/recipes/suggestions", json=demande, headers=headers)


def restant(client, headers):
    return client.get("/api/sessions/me", headers=headers).json()["remaining"]


def test_suggestion_reussie_debite_le_quota(client, headers, monkeypatch):
    simuler_ia(monkeypatch, recette("Salade"))
    r = proposer(client, headers)
    assert r.status_code == 200
    assert r.json()["suggestions"][0]["recipe"]["title"] == "Salade"
    assert restant(client, headers) == 4


@pytest.mark.parametrize("ingredient, changes", [
    ("tomate", {"allergens": ["egg"]}),
    ("tomate", {"allergen_information_complete": False}),
    ("tomate", {"duration_minutes": 45}),
    ("tomate", {"language": "ar"}),
    ("oignon", {}),  # aversion
])
def test_recette_dangereuse_de_l_ia_ecartee(
    client, headers, monkeypatch, ingredient, changes
):
    simuler_ia(monkeypatch, recette("Interdite", ingredient, **changes), recette("Ok"))
    r = proposer(client, headers, aversions=["oignon"])
    assert [s["recipe"]["title"] for s in r.json()["suggestions"]] == ["Ok"]


def test_aucune_recette_compatible(client, headers, monkeypatch):
    simuler_ia(monkeypatch, recette("Interdite", allergens=["egg"]))
    r = proposer(client, headers)
    assert r.json() == {"suggestions": [], "warnings": ["NO_MATCH"]}