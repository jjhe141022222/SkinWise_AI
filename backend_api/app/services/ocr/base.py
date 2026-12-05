from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional
import numpy as np


@dataclass
class OcrLine:
    text: str
    confidence: float
    bbox: List[List[float]] = field(default_factory=list)


@dataclass
class OcrProviderResult:
    engine_name: str
    available: bool
    raw_text: str
    lines: List[OcrLine] = field(default_factory=list)
    overall_confidence: Optional[float] = None
    error: Optional[str] = None


@dataclass
class ImageQualityReport:
    width: int
    height: int
    blur_score: float
    brightness: float
    contrast: float
    orientation_angle: float
    text_readability: str
    suitable: bool
    issues: List[str] = field(default_factory=list)
    suggestions: List[str] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "resolution": f"{self.width}x{self.height}",
            "width": self.width,
            "height": self.height,
            "blur_level": round(self.blur_score, 2),
            "brightness": round(self.brightness, 2),
            "contrast": round(self.contrast, 2),
            "orientation_angle": round(self.orientation_angle, 2),
            "text_readability": self.text_readability,
            "suitable": self.suitable,
            "issues": self.issues,
            "suggestions": self.suggestions,
        }


class OcrProvider(ABC):
    engine_name: str = "base"

    @abstractmethod
    def recognize(self, image_bgr: np.ndarray) -> OcrProviderResult:
        """Run text detection + recognition and return real lines and confidence."""
