"""
Slag classifier: maps a dominant HSV color to a slag group.
Uses rule-based approach (Phase 1). ML model will plug in later (Phase 3).
"""

from __future__ import annotations

from dataclasses import dataclass
from core.slag_groups import SLAG_GROUPS, UNKNOWN_GROUP


@dataclass
class ClassificationResult:
    group_id: str
    group_name: str
    description: str
    color_visual: str
    confidence: float          # 0.0 – 1.0 (rule-based: 1.0 if match, 0.0 if unknown)
    estimated_composition: dict
    basicity_range: dict


def classify(dominant_hsv: list[int]) -> ClassificationResult:
    """
    Classify a slag sample based on its dominant HSV color.

    Args:
        dominant_hsv: [H, S, V] values (OpenCV scale: H 0-180, S 0-255, V 0-255)

    Returns:
        ClassificationResult for the best-matching group.
    """
    h, s, v = dominant_hsv[0], dominant_hsv[1], dominant_hsv[2]

    # Group D (dark) takes priority — very low brightness always means dark slag
    # regardless of hue
    if v < 60:
        grp = SLAG_GROUPS["D"]
        return _build_result("D", grp, confidence=0.90)

    # Group E (light/basic) — very low saturation + high brightness
    if s < 40 and v > 160:
        grp = SLAG_GROUPS["E"]
        return _build_result("E", grp, confidence=0.85)

    # Check remaining groups by HSV rules
    for group_id, group in SLAG_GROUPS.items():
        if group_id in ("D", "E"):
            continue  # already checked above
        for rule in group.get("hsv_rules", []):
            if (
                rule["h_min"] <= h <= rule["h_max"]
                and rule["s_min"] <= s <= rule["s_max"]
                and rule["v_min"] <= v <= rule["v_max"]
            ):
                return _build_result(group_id, group, confidence=0.80)

    # Fallback: no rule matched
    return ClassificationResult(
        group_id=UNKNOWN_GROUP["id"],
        group_name=UNKNOWN_GROUP["name"],
        description=UNKNOWN_GROUP["description"],
        color_visual=UNKNOWN_GROUP["color_visual"],
        confidence=0.0,
        estimated_composition={},
        basicity_range={"min": 0.0, "max": 0.0},
    )


def _build_result(group_id: str, group: dict, confidence: float) -> ClassificationResult:
    return ClassificationResult(
        group_id=group_id,
        group_name=group["name"],
        description=group["description"],
        color_visual=group["color_visual"],
        confidence=confidence,
        estimated_composition=group.get("estimated_composition", {}),
        basicity_range=group.get("basicity_range", {"min": 0.0, "max": 0.0}),
    )
