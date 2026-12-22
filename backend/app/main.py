
from fastapi import FastAPI

from app.core.config import settings


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
)


@app.get("/")
def root():
    return {
        "message": "Bienvenue sur Frigo SOS API"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "Frigo SOS API",
    }
