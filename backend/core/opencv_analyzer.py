"""
OpenCV-based image analyzer.
Extracts dominant color from a Region of Interest (ROI) in HSV and RGB space.
"""

from __future__ import annotations

import cv2
import numpy as np
from dataclasses import dataclass
from pathlib import Path


@dataclass
class ColorResult:
    dominant_hsv: list[int]   # [H, S, V]
    dominant_rgb: list[int]   # [R, G, B]
    dominant_hex: str         # e.g. "#4a8c55"
    hsv_std: list[float]      # standard deviation [H_std, S_std, V_std]
    roi_used: dict            # {x, y, width, height}


def analyze_roi(image_path: str | Path, roi: dict) -> ColorResult:
    """
    Load an image and compute the dominant color in the given ROI.

    Args:
        image_path: path to the image file (WebP, JPEG, PNG …)
        roi: dict with keys x, y, width, height (pixel coords)

    Returns:
        ColorResult with HSV, RGB, hex and std deviation.
    """
    img_bgr = cv2.imread(str(image_path))
    if img_bgr is None:
        raise ValueError(f"Could not open image: {image_path}")

    h, w = img_bgr.shape[:2]

    # Clamp ROI to image bounds
    x = max(0, int(roi["x"]))
    y = max(0, int(roi["y"]))
    rw = min(int(roi["width"]),  w - x)
    rh = min(int(roi["height"]), h - y)

    if rw <= 0 or rh <= 0:
        raise ValueError("ROI is outside image bounds or has zero area.")

    crop_bgr = img_bgr[y : y + rh, x : x + rw]

    # Convert to HSV
    crop_hsv = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2HSV)

    # Mean color in HSV
    mean_hsv = cv2.mean(crop_hsv)[:3]
    std_hsv  = [float(np.std(crop_hsv[:, :, c])) for c in range(3)]

    dominant_hsv = [int(round(v)) for v in mean_hsv]

    # Convert mean HSV pixel to RGB for display
    hsv_pixel = np.uint8([[dominant_hsv]])
    rgb_pixel  = cv2.cvtColor(hsv_pixel, cv2.COLOR_HSV2RGB)[0][0]
    dominant_rgb = [int(rgb_pixel[0]), int(rgb_pixel[1]), int(rgb_pixel[2])]
    dominant_hex = "#{:02x}{:02x}{:02x}".format(*dominant_rgb)

    return ColorResult(
        dominant_hsv=dominant_hsv,
        dominant_rgb=dominant_rgb,
        dominant_hex=dominant_hex,
        hsv_std=[round(s, 2) for s in std_hsv],
        roi_used={"x": x, "y": y, "width": rw, "height": rh},
    )
