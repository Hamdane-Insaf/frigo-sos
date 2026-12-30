import base64
import hashlib
import re
from pathlib import Path

from fastapi import FastAPI
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

STATIC_DIR = Path(__file__).resolve().parents[1] / "static"


def register_docs(app: FastAPI) -> None:
    """Sert /docs avec des fichiers locaux et une politique CSP."""
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


    @app.get("/docs", include_in_schema=False)
    def docs():
        html = get_swagger_ui_html(
            openapi_url=app.openapi_url,
            title=app.title,
            swagger_js_url="/static/swagger-ui-bundle.js",
            swagger_css_url="/static/swagger-ui.css",
            swagger_favicon_url="data:,",
        ).body.decode()

        # Autorise uniquement le script intégré à la page, par son empreinte
        script = re.search(r"<script>(.*?)</script>", html, re.S).group(1)
        digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
        csp = (
            "default-src 'self'; "

            f"script-src 'self' 'sha256-{digest}'; "
            "style-src 'self'; "
            "img-src 'self' data:; "
            "object-src 'none'; "
            "base-uri 'self'; "
            "form-action 'self'; "
            "frame-ancestors 'none'"
        )
        return HTMLResponse(
            html,
            headers={
                "Content-Security-Policy": csp,
                "Cross-Origin-Embedder-Policy": "require-corp",
            },
        )