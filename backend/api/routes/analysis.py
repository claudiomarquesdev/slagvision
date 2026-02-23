"""
Image analysis endpoint.
POST  /api/analyze          – upload image + ROI, returns full analysis
GET   /api/analyses         – paginated list (filter by date)
GET   /api/analyses/{id}   – single analysis detail
"""

from __future__ import annotations

import uuid
import shutil
from datetime import date, datetime
from pathlib import Path

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import JSONResponse
from PIL import Image
from bson import ObjectId

from config import settings
from core.opencv_analyzer import analyze_roi
from core.slag_classifier import classify
from db.mongo import get_db
from db.schemas import (
    AnalysisListItem,
    AnalysisResponse,
    CVResult,
    PaginatedAnalyses,
    ROI,
)

router = APIRouter(prefix="/api", tags=["analysis"])

UPLOAD_DIR = Path(settings.upload_dir)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_BYTES = settings.max_image_size_mb * 1024 * 1024


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _doc_to_response(doc: dict, request_base_url: str) -> AnalysisResponse:
    image_url = f"{str(request_base_url).rstrip('/')}/uploads/{Path(doc['image_path']).name}"
    return AnalysisResponse(
        id=str(doc["_id"]),
        created_at=doc["created_at"],
        session_date=doc["session_date"],
        image_url=image_url,
        image_original_name=doc["image_original_name"],
        roi=ROI(**doc["roi"]),
        cv_result=CVResult(**doc["cv_result"]),
        lab_result=doc.get("lab_result"),
        notes=doc.get("notes", ""),
    )


# ─── Routes ───────────────────────────────────────────────────────────────────

@router.post("/analyze", response_model=AnalysisResponse, status_code=201)
async def analyze(
    request: Request,
    file: UploadFile = File(...),
    roi_x: int = Form(...),
    roi_y: int = Form(...),
    roi_width: int = Form(...),
    roi_height: int = Form(...),
    notes: str = Form(""),
):
    """
    Upload an image and select a ROI to analyze the slag.
    Returns classification result with estimated chemical composition.
    """
    # Validate size
    contents = await file.read()
    if len(contents) > MAX_BYTES:
        raise HTTPException(413, f"Image exceeds {settings.max_image_size_mb} MB limit.")

    # Save as WebP (optimized)
    file_id = uuid.uuid4().hex
    dest_path = UPLOAD_DIR / f"{file_id}.webp"
    try:
        with Image.open(__import__("io").BytesIO(contents)) as img:
            img.convert("RGB").save(dest_path, "WEBP", quality=settings.webp_quality)
    except Exception as exc:
        raise HTTPException(400, f"Invalid image file: {exc}")

    roi = {"x": roi_x, "y": roi_y, "width": roi_width, "height": roi_height}

    # Analyse with OpenCV
    try:
        color_result = analyze_roi(dest_path, roi)
    except Exception as exc:
        dest_path.unlink(missing_ok=True)
        raise HTTPException(422, f"Analysis failed: {exc}")

    # Classify
    classification = classify(color_result.dominant_hsv)

    cv_result = {
        "dominant_color_hsv": color_result.dominant_hsv,
        "dominant_color_rgb": color_result.dominant_rgb,
        "dominant_color_hex": color_result.dominant_hex,
        "predicted_group": classification.group_id,
        "group_name": classification.group_name,
        "description": classification.description,
        "color_visual": classification.color_visual,
        "confidence": classification.confidence,
        "estimated_composition": classification.estimated_composition,
        "basicity_range": classification.basicity_range,
    }

    now = datetime.utcnow()
    doc = {
        "created_at": now,
        "session_date": date.today().isoformat(),
        "image_path": str(dest_path),
        "image_original_name": file.filename or "unknown",
        "roi": roi,
        "cv_result": cv_result,
        "lab_result": None,
        "notes": notes,
    }

    db = get_db()
    result = await db["analyses"].insert_one(doc)
    doc["_id"] = result.inserted_id

    return _doc_to_response(doc, request.base_url)


@router.get("/analyses", response_model=PaginatedAnalyses)
async def list_analyses(
    request: Request,
    session_date: str | None = None,
    page: int = 1,
    page_size: int = 20,
):
    """List analyses, optionally filtered by session_date (YYYY-MM-DD)."""
    db = get_db()
    filt: dict = {}
    if session_date:
        filt["session_date"] = session_date

    total = await db["analyses"].count_documents(filt)
    skip = (page - 1) * page_size
    cursor = db["analyses"].find(filt).sort("created_at", -1).skip(skip).limit(page_size)

    items = []
    async for doc in cursor:
        cv = doc["cv_result"]
        items.append(
            AnalysisListItem(
                id=str(doc["_id"]),
                created_at=doc["created_at"],
                session_date=doc["session_date"],
                image_url=f"{str(request.base_url).rstrip('/')}/uploads/{Path(doc['image_path']).name}",
                predicted_group=cv["predicted_group"],
                group_name=cv["group_name"],
                confidence=cv["confidence"],
                confirmed=doc.get("lab_result") is not None,
            )
        )

    return PaginatedAnalyses(total=total, page=page, page_size=page_size, items=items)


@router.get("/analyses/{analysis_id}", response_model=AnalysisResponse)
async def get_analysis(analysis_id: str, request: Request):
    """Get full details of a single analysis by its MongoDB ObjectId."""
    db = get_db()
    try:
        oid = ObjectId(analysis_id)
    except Exception:
        raise HTTPException(400, "Invalid analysis ID format.")

    doc = await db["analyses"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(404, "Analysis not found.")

    return _doc_to_response(doc, request.base_url)
