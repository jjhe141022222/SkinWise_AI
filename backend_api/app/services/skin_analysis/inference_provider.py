import base64
import json
from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional

import cv2
import httpx
import numpy as np

from app.core.config import get_settings

SUPPORTED_SKIN_CONCERNS = (
    "acne_lesions",
    "visible_redness",
    "hyperpigmentation_dark_spots",
    "uneven_skin_tone",
    "visible_pores",
    "texture_irregularities",
    "wrinkle_appearance",
    "dryness_indicators",
)

CONFIDENCE_THRESHOLD = 0.55

STANDARD_LIMITATIONS = [
    "A 2D photograph cannot diagnose skin diseases or measure invisible physiological properties (hydration %, sebum rate, or barrier integrity).",
    "OpenCV face detection validates framing and image quality only; it is not a clinically validated dermatology classifier.",
]


class SkinInferenceProvider(ABC):
    provider_name: str = "base"
    model_version: Optional[str] = None

    @abstractmethod
    def is_configured(self) -> bool:
        raise NotImplementedError

    @abstractmethod
    def analyze_face_region(
        self,
        img_bgr: np.ndarray,
        face_bbox: Optional[Dict[str, int]],
    ) -> Dict[str, Any]:
        raise NotImplementedError


class UnconfiguredSkinInferenceProvider(SkinInferenceProvider):
    """Honest fallback when no external AI vision key or trained skin concern model is configured."""

    provider_name = "opencv_quality_only"
    model_version = "haar-quality-v1"

    def is_configured(self) -> bool:
        return False

    def analyze_face_region(
        self,
        img_bgr: np.ndarray,
        face_bbox: Optional[Dict[str, int]],
    ) -> Dict[str, Any]:
        return {
            "status": "inference_unavailable",
            "provider_name": self.provider_name,
            "model_version": self.model_version,
            "findings": [],
            "limitations": STANDARD_LIMITATIONS
            + [
                "No external AI vision API key (OPENAI_API_KEY / GEMINI_API_KEY) or trained skin concern model is configured. Falling back to your Phase 5 questionnaire profile without fabricating image-derived scores."
            ],
        }


class OpenAIVisionSkinProvider(SkinInferenceProvider):
    provider_name = "openai_vision"
    model_version = "gpt-4o-mini"

    def __init__(self, api_key: str):
        self.api_key = api_key

    def is_configured(self) -> bool:
        return bool(self.api_key and self.api_key.strip())

    def analyze_face_region(
        self,
        img_bgr: np.ndarray,
        face_bbox: Optional[Dict[str, int]],
    ) -> Dict[str, Any]:
        crop = img_bgr
        if face_bbox:
            x, y, w, h = face_bbox["x"], face_bbox["y"], face_bbox["w"], face_bbox["h"]
            crop = img_bgr[max(0, y) : y + h, max(0, x) : x + w]
        ok, buf = cv2.imencode(".jpg", crop)
        if not ok:
            return UnconfiguredSkinInferenceProvider().analyze_face_region(img_bgr, face_bbox)

        b64 = base64.b64encode(buf.tobytes()).decode("ascii")
        prompt = (
            "Analyze only visually observable cosmetic skin traits in this cropped face region. "
            f"Allowed concern_key values: {', '.join(SUPPORTED_SKIN_CONCERNS)}. "
            "Never diagnose medical conditions or invent hydration/sebum percentages. "
            "Return strict JSON: {\"findings\": [{\"concern_key\": str, \"confidence_score\": float, "
            "\"severity_label\": \"mild|moderate|notable\", \"explanation\": str, \"suggested_approach\": str}]}"
        )
        try:
            with httpx.Client(timeout=20.0) as client:
                resp = client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {self.api_key}"},
                    json={
                        "model": self.model_version,
                        "response_format": {"type": "json_object"},
                        "messages": [
                            {
                                "role": "user",
                                "content": [
                                    {"type": "text", "text": prompt},
                                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
                                ],
                            }
                        ],
                        "max_tokens": 500,
                    },
                )
                resp.raise_for_status()
                raw_json = resp.json()["choices"][0]["message"]["content"]
                parsed = json.loads(raw_json)
        except Exception:
            return {
                "status": "inference_unavailable",
                "provider_name": self.provider_name,
                "model_version": self.model_version,
                "findings": [],
                "limitations": STANDARD_LIMITATIONS
                + ["External vision provider request failed or timed out; no fabricated scores generated."],
            }

        accepted: List[Dict[str, Any]] = []
        for f in parsed.get("findings", []):
            key = f.get("concern_key")
            conf = float(f.get("confidence_score") or 0.0)
            if key in SUPPORTED_SKIN_CONCERNS and conf >= CONFIDENCE_THRESHOLD:
                accepted.append(
                    {
                        "concern_key": key,
                        "observation_source": "image_model",
                        "confidence_score": round(min(1.0, conf), 3),
                        "severity_label": f.get("severity_label") or "mild",
                        "explanation": f.get("explanation") or "Visually observed surface trait.",
                        "suggested_approach": f.get("suggested_approach") or "Support with gentle daily skincare.",
                        "limitations": "2D image observation only; not a clinical diagnosis.",
                    }
                )
        return {
            "status": "completed",
            "provider_name": self.provider_name,
            "model_version": self.model_version,
            "findings": accepted,
            "limitations": STANDARD_LIMITATIONS,
        }


def get_skin_inference_provider() -> SkinInferenceProvider:
    settings = get_settings()
    if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY.strip():
        return OpenAIVisionSkinProvider(settings.OPENAI_API_KEY.strip())
    return UnconfiguredSkinInferenceProvider()
