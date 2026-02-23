"""
Unit tests for the OpenCV analyzer and slag classifier.
Run with: pytest tests/ -v
"""

import numpy as np
import cv2
import pytest
from pathlib import Path
from tempfile import TemporaryDirectory

from core.opencv_analyzer import analyze_roi
from core.slag_classifier import classify


def _make_solid_image(rgb: tuple, size: int = 200) -> Path:
    """Create a temporary solid-color PNG image and return its path."""
    img = np.full((size, size, 3), rgb[::-1], dtype=np.uint8)  # RGB → BGR
    tmp = TemporaryDirectory()
    path = Path(tmp.name) / "test.png"
    cv2.imwrite(str(path), img)
    # Keep tmp alive by attaching to the path object
    path._tmp = tmp  # type: ignore
    return path


# ─── Analyzer tests ───────────────────────────────────────────────────────────

def test_analyzer_returns_correct_hex_for_green():
    path = _make_solid_image((60, 130, 75))
    roi = {"x": 10, "y": 10, "width": 50, "height": 50}
    result = analyze_roi(path, roi)
    assert result.dominant_hex.startswith("#")
    assert len(result.dominant_hex) == 7


def test_analyzer_clamps_roi_to_image_bounds():
    path = _make_solid_image((200, 200, 200))
    roi = {"x": 0, "y": 0, "width": 10000, "height": 10000}
    result = analyze_roi(path, roi)
    assert result.roi_used["width"] == 200
    assert result.roi_used["height"] == 200


def test_analyzer_raises_on_invalid_path():
    with pytest.raises(ValueError, match="Could not open"):
        analyze_roi("nonexistent_image.jpg", {"x": 0, "y": 0, "width": 10, "height": 10})


# ─── Classifier tests ─────────────────────────────────────────────────────────

def test_classify_dark_image_returns_group_D():
    # Very dark → Group D regardless of hue
    result = classify([90, 100, 30])
    assert result.group_id == "D"


def test_classify_bright_desaturated_returns_group_E():
    # Low saturation + high brightness → Group E (light/basic)
    result = classify([20, 15, 220])
    assert result.group_id == "E"


def test_classify_green_returns_group_A():
    # Green hue, moderate saturation and brightness → Group A
    result = classify([90, 150, 130])
    assert result.group_id == "A"


def test_classify_amber_returns_group_C():
    # Amber hue → Group C
    result = classify([25, 180, 180])
    assert result.group_id == "C"


def test_classify_result_has_composition():
    result = classify([90, 150, 130])
    assert "SiO2" in result.estimated_composition
    assert result.confidence > 0
