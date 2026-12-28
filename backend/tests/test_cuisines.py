import pytest


@pytest.mark.parametrize("langue, label", [("fr", "Marocaine"), ("ar", "مغربي")])
def test_cuisines_langue(client, langue, label):
    response = client.get(f"/api/cuisines?langue={langue}")
    assert response.status_code == 200
    assert response.json()[0] == {"code": "moroccan", "label": label}


def test_cuisines_liste_complete(client):
    codes = [item["code"] for item in client.get("/api/cuisines").json()]
    assert codes == [
        "moroccan", "spanish", "italian", "french", "asian", "lebanese", "other",
    ]