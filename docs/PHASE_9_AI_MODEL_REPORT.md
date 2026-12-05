# Phase 9 AI Model & Inference Report

## 1. Vision & Inference Stack
- **Face Detection & Image Quality**: `cv2 4.10.0` (`haarcascade_frontalface_default.xml`, Laplacian variance sharpness `>= 45.0`, mean grayscale brightness `40.0..245.0`, minimum resolution `240x240`px). `mediapipe` is not installed in `.venv`.
- **Concern Inference Provider (`backend_api/app/services/skin_analysis/inference_provider.py`)**:
  - Supported concern taxonomy: `acne_lesions`, `visible_redness`, `hyperpigmentation_dark_spots`, `uneven_skin_tone`, `visible_pores`, `texture_irregularities`, `wrinkle_appearance`, `dryness_indicators`.
  - Confidence threshold: `0.55` (`CONFIDENCE_THRESHOLD`).
  - Default unconfigured state: `UnconfiguredSkinInferenceProvider` (`status="inference_unavailable"`, `findings=[]`, zero fabricated scores).
  - External provider: `OpenAIVisionSkinProvider` (`gpt-4o-mini` via `httpx`) activates automatically when `OPENAI_API_KEY` is configured on the server.

## 2. Scientific Limitations
- 2D photographs cannot diagnose dermatological diseases or measure invisible physiological properties (hydration %, sebum output, barrier integrity).
- OpenCV face detection validates framing and image quality only; it does not classify skin concerns.
