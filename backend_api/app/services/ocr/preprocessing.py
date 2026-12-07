import os
import re
from typing import Dict, Optional, Tuple
import cv2
import numpy as np

from app.core.config import get_settings
from app.services.ocr.base import ImageQualityReport


ALLOWED_IMAGE_MAGIC = {
    b"\xff\xd8\xff": "image/jpeg",
    b"\x89PNG\r\n\x1a\n": "image/png",
    b"RIFF": "image/webp",
}


def resolve_private_storage_path(storage_key: Optional[str]) -> Optional[str]:
    """Ensure a stored path resolves strictly inside PRIVATE_STORAGE_DIR."""
    if not storage_key:
        return None
    root = os.path.realpath(get_settings().PRIVATE_STORAGE_DIR)
    candidate = os.path.realpath(storage_key)
    try:
        common = os.path.commonpath([root, candidate])
    except ValueError:
        return None
    if common != root or candidate == root:
        return None
    return candidate


def validate_image_bytes(raw_bytes: bytes) -> Tuple[str, np.ndarray]:
    if not raw_bytes or len(raw_bytes) < 16:
        raise ValueError("Empty or truncated image file.")
    detected_mime = None
    for magic, mime in ALLOWED_IMAGE_MAGIC.items():
        if raw_bytes.startswith(magic):
            if mime == "image/webp" and raw_bytes[8:12] != b"WEBP":
                continue
            detected_mime = mime
            break
    if not detected_mime:
        raise ValueError("Unsupported or invalid image signature (only JPEG, PNG, WEBP allowed).")

    nparr = np.frombuffer(raw_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None or img.size == 0:
        raise ValueError("Failed to decode image bytes via OpenCV.")

    settings = get_settings()
    h, w = img.shape[:2]
    if h > settings.MAX_IMAGE_DIMENSION or w > settings.MAX_IMAGE_DIMENSION:
        raise ValueError(f"Image dimensions exceed maximum allowed ({settings.MAX_IMAGE_DIMENSION}px).")
    if h * w > settings.MAX_IMAGE_PIXELS:
        raise ValueError("Image pixel count exceeds maximum allowed safety limit.")
    return detected_mime, img


def sanitize_filename(filename: str) -> str:
    base = os.path.basename(filename or "upload.jpg")
    clean = re.sub(r"[^A-Za-z0-9._-]", "_", base)
    return clean[:80] or "upload.jpg"


class ImagePreprocessor:
    """OpenCV image quality assessment, deskew, denoising, CLAHE, and normalization."""

    def assess_quality(self, img_bgr: np.ndarray) -> ImageQualityReport:
        h, w = img_bgr.shape[:2]
        # Downscale large images for fast quality & skew estimation while preserving original w/h
        sample = img_bgr
        if max(h, w) > 900:
            s = 900.0 / float(max(h, w))
            sample = cv2.resize(img_bgr, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(sample, cv2.COLOR_BGR2GRAY)
        blur_score = float(cv2.Laplacian(gray, cv2.CV_64F).var())
        brightness = float(np.mean(gray))
        contrast = float(np.std(gray))
        angle = self.detect_skew_angle(gray)

        issues = []
        suggestions = []

        if min(h, w) < 260:
            issues.append(f"Low resolution ({w}x{h}).")
            suggestions.append("Move camera closer to the ingredient list or upload a higher-resolution photo.")
        if blur_score < 28.0:
            issues.append(f"Motion or focus blur detected (Laplacian={blur_score:.1f}).")
            suggestions.append("Hold camera steady for 1 second and tap to focus on small INCI text.")
        if brightness < 45.0:
            issues.append(f"Underexposed / dark image (brightness={brightness:.1f}).")
            suggestions.append("Increase ambient lighting or enable device flashlight.")
        elif brightness > 235.0:
            issues.append(f"Overexposed / harsh glare (brightness={brightness:.1f}).")
            suggestions.append("Tilt glossy packaging slightly away from direct overhead light.")
        if contrast < 18.0:
            issues.append(f"Low text contrast (std={contrast:.1f}).")
            suggestions.append("Ensure text stands out cleanly against packaging background.")

        readability = "good" if not issues else ("fair" if len(issues) == 1 and blur_score >= 22.0 else "poor")
        suitable = len(issues) == 0 or (readability == "fair" and min(h, w) >= 260)

        return ImageQualityReport(
            width=w,
            height=h,
            blur_score=blur_score,
            brightness=brightness,
            contrast=contrast,
            orientation_angle=angle,
            text_readability=readability,
            suitable=suitable,
            issues=issues,
            suggestions=suggestions,
        )

    def detect_skew_angle(self, gray: np.ndarray) -> float:
        edges = cv2.Canny(gray, 50, 150, apertureSize=3)
        lines = cv2.HoughLinesP(edges, 1, np.pi / 180, threshold=80, minLineLength=80, maxLineGap=15)
        if lines is None or len(lines) == 0:
            return 0.0
        angles = []
        for line in lines[:40]:
            x1, y1, x2, y2 = line[0]
            dx = x2 - x1
            dy = y2 - y1
            if abs(dx) > 10:
                deg = float(np.degrees(np.arctan2(dy, dx)))
                if -45.0 <= deg <= 45.0:
                    angles.append(deg)
        return float(np.median(angles)) if angles else 0.0

    def build_sharpened_pass(self, enhanced_bgr: np.ndarray) -> np.ndarray:
        gaussian = cv2.GaussianBlur(enhanced_bgr, (0, 0), sigmaX=1.2)
        return cv2.addWeighted(enhanced_bgr, 1.35, gaussian, -0.35, 0)

    def build_adaptive_threshold_pass(self, enhanced_bgr: np.ndarray) -> np.ndarray:
        gray = cv2.cvtColor(enhanced_bgr, cv2.COLOR_BGR2GRAY)
        clahe = cv2.createCLAHE(clipLimit=2.4, tileGridSize=(8, 8)).apply(gray)
        binary = cv2.adaptiveThreshold(
            clahe, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 25, 11
        )
        return cv2.cvtColor(binary, cv2.COLOR_GRAY2BGR)

    def extract_horizontal_tiles(
        self, img_bgr: np.ndarray, num_tiles: int = 3, overlap_ratio: float = 0.16
    ) -> list[np.ndarray]:
        h, w = img_bgr.shape[:2]
        if h < 420 or num_tiles < 2:
            return []
        step = h / float(num_tiles)
        pad = int(step * overlap_ratio)
        tiles: list[np.ndarray] = []
        for idx in range(num_tiles):
            y0 = max(0, int(idx * step) - (pad if idx > 0 else 0))
            y1 = min(h, int((idx + 1) * step) + (pad if idx < num_tiles - 1 else 0))
            if y1 - y0 >= 80:
                tiles.append(img_bgr[y0:y1, 0:w])
        return tiles

    def normalize_and_enhance(
        self,
        img_bgr: np.ndarray,
        max_dim: int = 2400,
        include_extra_passes: bool = False,
    ) -> Dict[str, np.ndarray]:
        h, w = img_bgr.shape[:2]
        resized = img_bgr
        if max(h, w) > max_dim:
            scale = max_dim / float(max(h, w))
            resized = cv2.resize(img_bgr, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
        elif max(h, w) < 1400:
            # Gently upscale small packaging photos so tiny INCI print remains legible
            scale = min(2.2, 1600.0 / float(max(1, max(h, w))))
            resized = cv2.resize(
                img_bgr, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_CUBIC
            )

        gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
        angle = self.detect_skew_angle(gray)
        deskewed = resized
        if abs(angle) >= 0.8:
            center = (resized.shape[1] // 2, resized.shape[0] // 2)
            mat = cv2.getRotationMatrix2D(center, angle, 1.0)
            deskewed = cv2.warpAffine(
                resized, mat, (resized.shape[1], resized.shape[0]),
                flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE,
            )

        denoised = cv2.bilateralFilter(deskewed, d=5, sigmaColor=40, sigmaSpace=40)
        lab = cv2.cvtColor(denoised, cv2.COLOR_BGR2LAB)
        l_ch, a_ch, b_ch = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8)).apply(l_ch)
        enhanced_bgr = cv2.cvtColor(cv2.merge([clahe, a_ch, b_ch]), cv2.COLOR_LAB2BGR)

        result: Dict[str, np.ndarray] = {
            "original_resized": resized,
            "deskewed_bgr": deskewed,
            "enhanced_bgr": enhanced_bgr,
        }
        if include_extra_passes:
            result["sharpened_bgr"] = self.build_sharpened_pass(enhanced_bgr)
            result["adaptive_bin"] = cv2.adaptiveThreshold(
                clahe, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 21, 10
            )
        return result
