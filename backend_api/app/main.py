import os
from contextlib import asynccontextmanager
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.db.base import Base
from app.db.init_db import seed_initial_data
from app.db.session import SessionLocal, engine
from app.middleware.security import (
    RateLimiterMiddleware,
    RequestSizeLimitMiddleware,
    SecurityHeadersMiddleware,
)
from app.services.ai import get_ai_orchestrator

settings = get_settings()
logger = configure_logging()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_initial_data(db)
    logger.info("SkinWise AI FastAPI backend started in %s mode", settings.APP_ENV)
    ai_status = get_ai_orchestrator().get_status()
    if ai_status.diagnostics is not None:
        logger.info(
            "AI provider diagnostics: gemini_api_key_configured=%s gemini_model=%s provider_status=%s",
            ai_status.diagnostics.gemini_api_key_configured,
            ai_status.diagnostics.gemini_model,
            ai_status.diagnostics.provider_status,
        )
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="2.0.0",
    openapi_url=None if settings.is_production else f"{settings.API_V1_PREFIX}/openapi.json",
    docs_url=None if settings.is_production else f"{settings.API_V1_PREFIX}/docs",
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=500, compresslevel=6)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestSizeLimitMiddleware)
app.add_middleware(RateLimiterMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(api_router, prefix=settings.API_V1_PREFIX)


def _resolve_frontend_dist_dir() -> Optional[str]:
    candidates = [
        os.environ.get("FRONTEND_DIST_DIR", "").strip(),
        "/app/frontend_dist",
        os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend-web", "dist")),
    ]
    for candidate in candidates:
        if candidate and os.path.isfile(os.path.join(candidate, "index.html")):
            return os.path.realpath(candidate)
    return None


_FRONTEND_DIST_DIR = _resolve_frontend_dist_dir()
if _FRONTEND_DIST_DIR:
    _assets_dir = os.path.join(_FRONTEND_DIST_DIR, "assets")
    if os.path.isdir(_assets_dir):
        app.mount("/assets", StaticFiles(directory=_assets_dir), name="frontend-assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        if full_path:
            candidate = os.path.realpath(os.path.join(_FRONTEND_DIST_DIR, full_path))
            try:
                common = os.path.commonpath([_FRONTEND_DIST_DIR, candidate])
            except ValueError:
                common = ""
            if common == _FRONTEND_DIST_DIR and os.path.isfile(candidate):
                return FileResponse(candidate)
        return FileResponse(os.path.join(_FRONTEND_DIST_DIR, "index.html"))
