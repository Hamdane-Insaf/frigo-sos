from uuid import UUID, uuid4

import pytest

from app.core.config import settings
from app.models import CatalogRecipe


def ajouter_recette(db, titre="Omelette", ingredient="oeuf", **changes):
    data = {
        "id": str(uuid4()), "title": titre, "description": "Simple",
        "image_url": None, "cuisine": "french", "difficulty": "easy",
        "prep_minutes": 5, "cook_minutes": 10, "duration_minutes": 15,
        "servings": 1,
        "ingredients": [{"id": None, "name": ingredient, "quantity_per_serving": 2,
                         "unit": "piece", "is_optional": False}],
        "steps": [{"position": 1, "instruction": "Cuire", "duration_minutes": 10,
                  "temperature_celsius": None, "timer_enabled": True}],
        "allergens": [], "allergen_information_complete": True,
        "source": "catalog", "base_recipe_id": None, "plating_tips": "Servir chaud",
        "safety_warning": "Bien cuire", "language": "fr",
    } | changes
    db.add(CatalogRecipe(
        id=UUID(data["id"]), language=data["language"], cuisine=data["cuisine"],
        difficulty=data["difficulty"], duration_minutes=data["duration_minutes"],
        featured=True, search_text=titre.casefold(), data=data,
    ))
    db.commit()
    return data


@pytest.fixture
def headers(client):
    r = client.post("/api/sessions", json={"device_id": str(uuid4())})
    return {"Authorization": f"Bearer {r.json()['token']}"}


def demande(**changes):
    return {
        "ingredients": [
            {"id": None, "name": nom, "quantity": 10, "unit": "piece",
             "expiry_date": None}
            for nom in ("oeuf", "tomate")
        ],
        "max_duration_minutes": 30, "servings": 2,
        "excluded_allergens": [], "language": "fr",
    } | changes


def proposer(client, headers, **changes):
    return client.post(
        "/api/recipes/suggestions", json=demande(**changes), headers=headers
    )


def test_recherche(client, db):
    ajouter_recette(db)
    ajouter_recette(db, "Salade", "tomate")
    r = client.get("/api/recipes?q=OMEL").json()
    assert r["total"] == 1
    assert r["items"][0]["title"] == "Omelette"


@pytest.mark.parametrize("filtre", [
    "cuisine=french", "difficulty=easy", "max_duration_minutes=20",
])
def test_filtres(client, db, filtre):
    ajouter_recette(db)
    ajouter_recette(db, "Tajine", cuisine="moroccan", difficulty="hard",
                    duration_minutes=60)
    r = client.get(f"/api/recipes?{filtre}").json()
    assert [item["title"] for item in r["items"]] == ["Omelette"]


def test_pagination(client, db):
    for titre in ("A", "B", "C"):
        ajouter_recette(db, titre)
    r = client.get("/api/recipes?page=2&page_size=2").json()
    assert r["total"] == 3
    assert [item["title"] for item in r["items"]] == ["C"]


def test_detail(client, db):
    recette = ajouter_recette(db)
    r = client.get(f"/api/recipes/{recette['id']}")
    assert r.status_code == 200
    assert r.json()["title"] == "Omelette"


def test_decouverte(client, db):
    ajouter_recette(db)
    r = client.get("/api/recipes/discover")
    assert [item["title"] for item in r.json()] == ["Omelette"]


def test_suggestion_sans_ia(client, db, headers):
    ajouter_recette(db)
    r = proposer(client, headers)
    assert r.status_code == 200
    assert r.json()["warnings"] == ["AI_UNAVAILABLE"]
    assert r.json()["suggestions"][0]["recipe"]["servings"] == 2
    me = client.get("/api/sessions/me", headers=headers)
    assert me.json()["remaining"] == 5  # échec de l'IA : quota non débité


@pytest.mark.parametrize("recette, criteres", [
    ({"allergens": ["egg"]}, {"excluded_allergens": ["egg"]}),
    ({"allergen_information_complete": False}, {"excluded_allergens": ["egg"]}),
    ({}, {"aversions": ["oeuf"]}),
    ({"duration_minutes": 45}, {}),
])
def test_recette_inadaptee_ecartee(client, db, headers, recette, criteres):
    ajouter_recette(db, "Interdite", "oeuf", **recette)
    ajouter_recette(db, "Autorisee", "tomate")
    r = proposer(client, headers, **criteres)
    titres = [s["recipe"]["title"] for s in r.json()["suggestions"]]
    assert titres == ["Autorisee"]


def test_quota_epuise(client, headers, monkeypatch):
    monkeypatch.setattr(settings, "request_limit", 0)
    assert proposer(client, headers).status_code == 429