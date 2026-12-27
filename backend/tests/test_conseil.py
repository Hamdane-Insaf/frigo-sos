from datetime import date

import pytest

from app.core.config import settings
from app.models import FicheConseil

FICHE = {
    "categorie": "ASTUCE",
    "texte_francais": "Couvrez la casserole",
    "texte_arabe": "غط القدر جيدا",
}
URL_ADMIN = "/api/admin/conseils"


@pytest.fixture
def admin_key(monkeypatch):
    monkeypatch.setattr(settings, "admin_api_key", "secret")
    return {"X-Admin-Key": "secret"}


def test_aucun_conseil(client):
    assert client.get("/api/conseil-du-jour").status_code == 404


@pytest.mark.parametrize(
    "langue, champ", [("fr", "texte_francais"), ("ar", "texte_arabe")]
)
def test_conseil_selon_la_langue(client, db, langue, champ):
    db.add(FicheConseil(**FICHE))
    db.commit()
    r = client.get(f"/api/conseil-du-jour?langue={langue}")
    assert r.status_code == 200
    assert r.json() == {"categorie": "ASTUCE", "texte": FICHE[champ]}


def test_conseil_choisi_selon_la_date(client, db):
    textes = ["Conseil numero 1", "Conseil numero 2", "Conseil numero 3"]
    for texte in textes:
        db.add(FicheConseil(**FICHE | {"texte_francais": texte}))
        db.commit()
    attendu = textes[date.today().toordinal() % 3]
    assert client.get("/api/conseil-du-jour").json()["texte"] == attendu


def test_admin_ajoute_un_conseil(client, admin_key):
    r = client.post(URL_ADMIN, json=FICHE, headers=admin_key)
    assert r.status_code == 201
    assert r.json()["id"]
    assert client.get("/api/conseil-du-jour").status_code == 200


@pytest.mark.parametrize("headers", [{}, {"X-Admin-Key": "faux"}])
def test_admin_sans_bonne_cle(client, admin_key, headers):
    assert client.post(URL_ADMIN, json=FICHE, headers=headers).status_code == 401


def test_admin_desactive(client, monkeypatch):
    monkeypatch.setattr(settings, "admin_api_key", None)
    assert client.post(URL_ADMIN, json=FICHE).status_code == 404