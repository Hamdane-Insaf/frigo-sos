from app.ai import ingredients
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import sessions, conseil, cuisine, recipes, ingredients
from app.core.config import settings
from app.core.errors import register_error_handlers
from app.core.docs import register_docs

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    docs_url=None,
)

register_error_handlers(app)
register_docs(app) 

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sessions.router)
app.include_router(conseil.router)
app.include_router(conseil.admin_router)
app.include_router(cuisine.router)
app.include_router(recipes.router)
app.include_router(ingredients.router)

SECURITY_HEADERS = {
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Cross-Origin-Opener-Policy": "same-origin",
}


@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers.update(SECURITY_HEADERS)
    return response

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": settings.app_name,
    }
