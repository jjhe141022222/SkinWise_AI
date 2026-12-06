import os
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np

from app.services.ocr.preprocessing import validate_image_bytes

MIN_DIMENSION = 240
MIN_BRIGHTNESS = 40.0
MAX_BRIGHTNESS = 245.0
MIN_LAPLACIAN_SHARPNESS = 45.0


_FACE_CASCADE: Optional[cv2.CascadeClassifier] = None


def _load_face_cascade() -> Optional[cv2.CascadeClassifier]:
    global _FACE_CASCADE
    if _FACE_CASCADE is not None:
        return _FACE_CASCADE
    cascade_path = os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml")
    if not os.path.exists(cascade_path):
        return None
    clf = cv2.CascadeClassifier(cascade_path)
    if clf.empty():
        return None
    _FACE_CASCADE = clf
    return _FACE_CASCADE


def assess_facial_image(raw_bytes: bytes) -> Dict[str, Any]:
    """
    Validate format, dimensions, lighting, blur, and single-face presence using OpenCV.
    Raises ValueError on invalid/unreadable image format.
    Returns suitable=False with clear rejection codes when unsuitable for analysis.
    """
    mime_type, img_bgr = validate_image_bytes(raw_bytes)
    height, width = img_bgr.shape[:2]
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)

    brightness = round(float(np.mean(gray)), 2)
    sharpness = round(float(cv2.Laplacian(gray, cv2.CV_64F).var()), 2)

    issues: List[Dict[str, str]] = []
    if width < MIN_DIMENSION or height < MIN_DIMENSION:
        issues.append(
            {
                "code": "INSUFFICIENT_RESOLUTION",
                "message": f"Image resolution ({width}x{height}) is too small; minimum {MIN_DIMENSION}x{MIN_DIMENSION}px required.",
            }
        )
    if brightness < MIN_BRIGHTNESS:
        issues.append(
            {
                "code": "POOR_LIGHTING_DARK",
                "message": "Lighting is too dark for reliable facial inspection. Please retake in even, bright lighting.",
            }
        )
    elif brightness > MAX_BRIGHTNESS:
        issues.append(
            {
                "code": "POOR_LIGHTING_OVEREXPOSED",
                "message": "Image is overexposed. Please avoid harsh direct flash or backlight.",
            }
        )
    if sharpness < MIN_LAPLACIAN_SHARPNESS:
        issues.append(
            {
                "code": "IMAGE_BLURRY",
                "message": "Image appears blurry. Hold the camera steady and refocus before retrying.",
            }
        )

    face_bbox: Optional[Dict[str, int]] = None
    face_count = 0
    cascade = _load_face_cascade()
    if cascade is not None:
        det_gray = gray
        inv_scale = 1.0
        if max(width, height) > 640:
            scale = 640.0 / float(max(width, height))
            inv_scale = 1.0 / scale
            det_gray = cv2.resize(
                gray, (int(width * scale), int(height * scale)), interpolation=cv2.INTER_AREA
            )
        dh, dw = det_gray.shape[:2]
        faces = cascade.detectMultiScale(
            det_gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(max(48, dw // 6), max(48, dh // 6)),
        )
        face_count = len(faces)
        if face_count == 0:
            issues.append(
                {
                    "code": "NO_FACE_DETECTED",
                    "message": "No clear front-facing face detected. Center your face in even lighting.",
                }
            )
        elif face_count > 1:
            issues.append(
                {
                    "code": "MULTIPLE_FACES_DETECTED",
                    "message": f"Detected {face_count} faces, creating ambiguity. Upload a photo with a single face.",
                }
            )
        else:
            x, y, w, h = [int(round(v * inv_scale)) for v in faces[0]]
            face_bbox = {"x": x, "y": y, "w": w, "h": h}

    return {
        "suitable": len(issues) == 0,
        "mime_type": mime_type,
        "file_size_bytes": len(raw_bytes),
        "issues": issues,
        "quality_metrics": {
            "width": int(width),
            "height": int(height),
            "brightness": brightness,
            "sharpness": sharpness,
            "face_count": face_count,
            "face_detector": "opencv_haar_frontalface" if cascade is not None else "unavailable",
        },
        "face_bbox": face_bbox,
        "img_bgr": img_bgr,
    }
