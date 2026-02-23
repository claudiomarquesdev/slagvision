"""
FastAPI application entry point.
"""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import settings
from db.mongo import close_client
from api.routes.analysis import router as analysis_router
from api.routes.results import router as results_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure upload folder exists
    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
    yield
    await close_client()


app = FastAPI(
    title="SlagVision API",
    description="Computer vision API for iron/steel slag analysis",
    version="1.0.0",
    lifespan=lifespan,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Static files (serve uploaded images) ─────────────────────────────────────
UPLOAD_DIR = Path(settings.upload_dir)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(analysis_router)
app.include_router(results_router)


@app.get("/", tags=["health"])
async def root():
    return {"status": "ok", "service": "SlagVision API", "version": "1.0.0"}


@app.get("/health", tags=["health"])
async def health():
    return {"status": "ok"}
