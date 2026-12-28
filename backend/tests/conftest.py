import os

import pytest

# Définies avant l'import de l'application : la configuration est lue à l'import.
TEST_URL = os.getenv(
    "TEST_DATABASE_URL",
    "postgresql+psycopg://frigo_user:change_this_password@localhost:5432/frigo_sos_test",
)
# Sécurité : les tests vident les tables, ils refusent donc toute base hors test.
if not TEST_URL.endswith("_test"):
    raise RuntimeError("TEST_DATABASE_URL doit désigner une base terminée par _test")

os.environ.update(
    DATABASE_URL=TEST_URL,
    AI_BASE_URL="http://ai.invalid",
    AI_API_KEY="test",
    AI_MODEL="test",
    REQUEST_LIMIT="5",
    LIMIT_WINDOW_HOURS="24",
    SESSION_HOURS="24",
    CORS_ORIGINS='["http://localhost:5173"]',
)

from fastapi.testclient import TestClient  # noqa: E402

from app.core.database import Base, SessionLocal, engine  # noqa: E402
import app.models  # noqa: E402,F401


@pytest.fixture
def clean_db():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield


@pytest.fixture
def client(clean_db):
    from app.main import app as api

    with TestClient(api) as c:
        yield c


@pytest.fixture
def db(clean_db):
    with SessionLocal() as session:
        yield session