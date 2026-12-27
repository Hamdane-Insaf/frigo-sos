from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


def error_response(status: int, code: str, message: str, details=None):
    return JSONResponse(
        status_code=status,
        content={
            "error": {
                "code": code,
                "message": message,
                "details": details or [],
                "request_id": f"req-{uuid4(), hex[:12]}",
            }
        },
    )


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    def validation_error(request: Request, exc: RequestValidationError):
        details = [
            {
                "code": e["type"],
                "message": e["msg"],
                "field": str(e["loc"][-1]) if e["loc"] else None,
            }
            for e in exc.errors()
        ]
        return error_response(422, "VALIDATION_ERROR", "Champs non conformes.", details)
