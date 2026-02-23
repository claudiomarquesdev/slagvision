"""
Pydantic schemas for request / response models.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Optional
from pydantic import BaseModel, Field


# ─── Shared ───────────────────────────────────────────────────────────────────

class ROI(BaseModel):
    x: int
    y: int
    width: int
    height: int


class ColorInfo(BaseModel):
    dominant_hsv: list[int]
    dominant_rgb: list[int]
    dominant_hex: str
    hsv_std: list[float]


class CompositionRange(BaseModel):
    min: float
    max: float
    unit: str = "%"


class BasicityRange(BaseModel):
    min: float
    max: float


class CVResult(BaseModel):
    dominant_color_hsv: list[int]
    dominant_color_rgb: list[int]
    dominant_color_hex: str
    predicted_group: str
    group_name: str
    description: str
    color_visual: str
    confidence: float
    estimated_composition: dict[str, Any]
    basicity_range: dict[str, float]


class LabResult(BaseModel):
    confirmed_group: str
    SiO2_pct: Optional[float] = None
    CaO_pct: Optional[float] = None
    Al2O3_pct: Optional[float] = None
    MgO_pct: Optional[float] = None
    FeO_pct: Optional[float] = None
    MnO_pct: Optional[float] = None
    S_pct: Optional[float] = None
    basicity_index: Optional[float] = None
    analysis_method: Optional[str] = None
    lab_notes: Optional[str] = None


# ─── Request schemas ──────────────────────────────────────────────────────────

class ConfirmResultRequest(BaseModel):
    lab_result: LabResult


# ─── Response schemas ─────────────────────────────────────────────────────────

class AnalysisResponse(BaseModel):
    id: str
    created_at: datetime
    session_date: str
    image_url: str
    image_original_name: str
    roi: ROI
    cv_result: CVResult
    lab_result: Optional[LabResult] = None
    notes: str = ""


class AnalysisListItem(BaseModel):
    id: str
    created_at: datetime
    session_date: str
    image_url: str
    predicted_group: str
    group_name: str
    confidence: float
    confirmed: bool


class PaginatedAnalyses(BaseModel):
    total: int
    page: int
    page_size: int
    items: list[AnalysisListItem]
