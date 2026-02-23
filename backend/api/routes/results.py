"""
Lab result confirmation endpoint.
PATCH /api/analyses/{id}/confirm  – register real laboratory result for an analysis
"""

from __future__ import annotations

from datetime import datetime
from fastapi import APIRouter, HTTPException, Request
from bson import ObjectId

from db.mongo import get_db
from db.schemas import AnalysisResponse, ConfirmResultRequest, ROI, CVResult

router = APIRouter(prefix="/api", tags=["results"])


@router.patch("/analyses/{analysis_id}/confirm", response_model=AnalysisResponse)
async def confirm_result(analysis_id: str, body: ConfirmResultRequest, request: Request):
    """
    Register the real laboratory result for a previously analyzed sample.
    This data will later be used to train/improve the ML model.
    """
    db = get_db()
    try:
        oid = ObjectId(analysis_id)
    except Exception:
        raise HTTPException(400, "Invalid analysis ID format.")

    doc = await db["analyses"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(404, "Analysis not found.")

    lab_data = body.lab_result.model_dump(exclude_none=True)
    lab_data["confirmed_at"] = datetime.utcnow()

    await db["analyses"].update_one(
        {"_id": oid},
        {"$set": {"lab_result": lab_data}},
    )

    # Return updated document
    updated = await db["analyses"].find_one({"_id": oid})

    from pathlib import Path
    image_url = f"{str(request.base_url).rstrip('/')}/uploads/{Path(updated['image_path']).name}"

    return AnalysisResponse(
        id=str(updated["_id"]),
        created_at=updated["created_at"],
        session_date=updated["session_date"],
        image_url=image_url,  # noqa: F841 — built above
        image_original_name=updated["image_original_name"],
        roi=ROI(**updated["roi"]),
        cv_result=CVResult(**updated["cv_result"]),
        lab_result=updated.get("lab_result"),
        notes=updated.get("notes", ""),
    )
