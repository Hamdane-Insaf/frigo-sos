from fastapi.testclient import TestClient


def test_health(monkeypatch):
    # Isolate the test from development configuration.
    monkeypatch.setenv("APP_NAME", "Frigo SOS API")
    monkeypatch.setenv("APP_ENV", "test")
    monkeypatch.setenv("DATABASE_URL", "sqlite+pysqlite:///:memory:")
    monkeypatch.setenv("AI_BASE_URL", "http://127.0.0.1:9")
    monkeypatch.setenv("AI_API_KEY", "test-only")
    monkeypatch.setenv("AI_MODEL", "test-model")

    # Import the application after configuring the test environment.
    from app.main import app

    with TestClient(app) as client:
        response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "service": "Frigo SOS API",
    }
