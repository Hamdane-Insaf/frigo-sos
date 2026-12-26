from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


PROJECT_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    app_name: str = "Frigo SOS API"
    app_env: str = "development"

    database_url: str

    ai_base_url: str
    ai_api_key: str
    ai_model: str

    request_limit: int = 5
    limit_window_hours: int = 24
    session_hours: int = 24
    cors_origins: list[str] = ["http://localhost:5173"]
    admin_api_key: str | None = None

    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
