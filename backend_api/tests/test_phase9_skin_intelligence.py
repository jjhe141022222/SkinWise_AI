import os
import cv2
import numpy as np

from app.api.v1.endpoints import skin_analysis as skin_analysis_ep
from app.services.skin_analysis.inference_provider import SkinInferenceProvider


def _register_and_login(client, email: str):
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "StrongPass!2026", "full_name": "Phase9 User"},
    )
    r = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "StrongPass!2026"},
    )
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _create_skin_profile(client, headers):
    r_d = client.post(
        "/api/v1/skin-assessment",
        headers=headers,
        json={
            "current_step": 1,
            "selected_skin_type": "Oily",
            "oiliness": "High",
            "dryness_tightness": "Mild",
            "reported_sensitivity": "High",
        },
    )
    aid = r_d.json()["assessment_id"]
    client.put(
        f"/api/v1/skin-assessment/{aid}",
        headers=headers,
        json={
            "current_step": 5,
            "selected_skin_type": "Oily",
            "oiliness": "High",
            "dryness_tightness": "Mild",
            "reported_sensitivity": "High",
            "concerns": ["Acne and breakouts", "Redness"],
            "goals": ["Support skin barrier care", "Reduce the appearance of blemishes"],
            "sensitivities": ["Synthetic Fragrance / Parfum"],
        },
    )
    r_c = client.post(f"/api/v1/skin-assessment/{aid}/complete", headers=headers)
    assert r_c.status_code == 200
    return r_c.json()["profile"]


def _encode_jpeg(img: np.ndarray) -> bytes:
    ok, buf = cv2.imencode(".jpg", img)
    assert ok
    return buf.tobytes()


def _make_sharp_bright_image(width: int = 360, height: int = 360) -> bytes:
    img = np.full((height, width, 3), 165, dtype=np.uint8)
    # Add high-frequency texture so Laplacian sharpness passes > 45
    for y in range(20, height - 20, 12):
        cv2.line(img, (20, y), (width - 20, y), (90, 110, 130), 2)
    return _encode_jpeg(img)


class _FixtureSkinInferenceProvider(SkinInferenceProvider):
    """Explicitly labeled test fixture simulating a configured external skin concern provider."""

    provider_name = "test_fixture_vision"
    model_version = "fixture-v1"

    def is_configured(self) -> bool:
        return True

    def analyze_face_region(self, img_bgr, face_bbox):
        return {
            "status": "completed",
            "provider_name": self.provider_name,
            "model_version": self.model_version,
            "findings": [
                {
                    "concern_key": "visible_redness",
                    "observation_source": "image_model",
                    "confidence_score": 0.82,
                    "severity_label": "mild",
                    "explanation": "Mild localized redness observed on cheek region.",
                    "suggested_approach": "Prioritize soothing humectants and barrier-supporting care.",
                    "limitations": "Test fixture observation; non-diagnostic.",
                }
            ],
            "limitations": ["Test fixture output for integration verification."],
        }


def test_facial_image_validation_quality_and_face_detection(client, monkeypatch):
    hdr = _register_and_login(client, "p9_qa@example.com")

    # 1. Consent required before upload
    r_noconsent = client.post("/api/v1/skin-analysis", headers=hdr, json={"consent_given": False})
    assert r_noconsent.status_code == 201
    aid_nc = r_noconsent.json()["analysis_id"]
    r_up_nc = client.post(
        f"/api/v1/skin-analysis/{aid_nc}/image",
        headers=hdr,
        files={"file": ("face.jpg", _make_sharp_bright_image(), "image/jpeg")},
    )
    assert r_up_nc.status_code == 400

    # 2. Invalid image bytes rejected
    r_sess = client.post("/api/v1/skin-analysis", headers=hdr, json={"consent_given": True})
    aid = r_sess.json()["analysis_id"]
    assert (
        client.post(
            f"/api/v1/skin-analysis/{aid}/image",
            headers=hdr,
            files={"file": ("bad.jpg", b"NOT_AN_IMAGE", "image/jpeg")},
        ).status_code
        == 400
    )

    # 3. Dark / blurry / no-face image rejected (422)
    dark_blur = _encode_jpeg(np.full((300, 300, 3), 15, dtype=np.uint8))
    r_dark = client.post(
        f"/api/v1/skin-analysis/{aid}/image",
        headers=hdr,
        files={"file": ("dark.jpg", dark_blur, "image/jpeg")},
    )
    assert r_dark.status_code == 422

    # 4. Multiple faces rejected (422)
    monkeypatch.setattr(
        cv2.CascadeClassifier,
        "detectMultiScale",
        lambda self, *args, **kwargs: np.array([[40, 40, 100, 100], [180, 40, 100, 100]]),
    )
    r_multi = client.post(
        f"/api/v1/skin-analysis/{aid}/image",
        headers=hdr,
        files={"file": ("two.jpg", _make_sharp_bright_image(), "image/jpeg")},
    )
    assert r_multi.status_code == 422
    assert r_multi.json()["detail"]["code"] == "MULTIPLE_FACES_DETECTED"


def test_skin_analysis_unconfigured_fallback_fixture_recommendations_privacy_and_deletion(client, monkeypatch):
    hdr_a = _register_and_login(client, "p9_flow_a@example.com")
    hdr_b = _register_and_login(client, "p9_flow_b@example.com")
    _create_skin_profile(client, hdr_a)

    # Simulate single front face detected
    monkeypatch.setattr(
        cv2.CascadeClassifier,
        "detectMultiScale",
        lambda self, *args, **kwargs: np.array([[60, 60, 160, 160]]),
    )

    # Create + upload
    r_s = client.post("/api/v1/skin-analysis", headers=hdr_a, json={"consent_given": True})
    aid = r_s.json()["analysis_id"]
    r_up = client.post(
        f"/api/v1/skin-analysis/{aid}/image",
        headers=hdr_a,
        files={"file": ("face.jpg", _make_sharp_bright_image(), "image/jpeg")},
    )
    assert r_up.status_code == 200
    assert r_up.json()["status"] == "image_validated"
    assert r_up.json()["face_bbox"]["w"] == 160

    # Default unconfigured provider honestly returns inference_unavailable with 0 fake findings
    r_unconf = client.post(f"/api/v1/skin-analysis/{aid}/analyze", headers=hdr_a)
    assert r_unconf.status_code == 200
    assert r_unconf.json()["status"] == "inference_unavailable"
    assert r_unconf.json()["findings"] == []
    assert len(r_unconf.json()["insights"]) >= 1

    # Explicitly labeled test fixture provider produces findings -> insights -> Phase 8 recommendations
    monkeypatch.setattr(skin_analysis_ep, "get_skin_inference_provider", lambda: _FixtureSkinInferenceProvider())
    r_fix = client.post(f"/api/v1/skin-analysis/{aid}/analyze", headers=hdr_a)
    assert r_fix.status_code == 200
    assert r_fix.json()["status"] == "completed"
    assert len(r_fix.json()["findings"]) == 1
    assert any(ins["observation_source"] == "image_model" for ins in r_fix.json()["insights"])

    r_rec = client.get(f"/api/v1/skin-analysis/{aid}/recommendations", headers=hdr_a)
    assert r_rec.status_code == 200
    assert r_rec.json()["recommendation_run"]["status"] == "completed"
    assert len(r_rec.json()["recommendation_run"]["results"]) >= 1

    # IDOR privacy protection
    assert client.get(f"/api/v1/skin-analysis/{aid}", headers=hdr_b).status_code == 403
    assert client.get(f"/api/v1/skin-analysis/{aid}/image", headers=hdr_b).status_code == 403
    assert client.get(f"/api/v1/skin-analysis/{aid}/recommendations", headers=hdr_b).status_code == 403
    assert client.delete(f"/api/v1/skin-analysis/{aid}", headers=hdr_b).status_code == 403

    # Image streaming works for owner, then deletion removes image & hides record
    assert client.get(f"/api/v1/skin-analysis/{aid}/image", headers=hdr_a).status_code == 200
    assert client.delete(f"/api/v1/skin-analysis/{aid}", headers=hdr_a).status_code == 200
    assert client.get(f"/api/v1/skin-analysis/{aid}", headers=hdr_a).status_code == 404


def test_progress_compare_and_assistant_endpoints(client, monkeypatch):
    assert client.post("/api/v1/assistant/chat", json={"message": "Hello"}).status_code == 401
    assert client.get("/api/v1/progress").status_code == 401

    hdr = _register_and_login(client, "p9_prog@example.com")
    _create_skin_profile(client, hdr)

    # Progress log creation & retrieval
    r_p = client.post(
        "/api/v1/progress",
        headers=hdr,
        json={"self_reported_changes": "Skin feels calmer in week 2", "notes": "Morning light"},
    )
    assert r_p.status_code == 201
    r_list = client.get("/api/v1/progress", headers=hdr)
    assert r_list.status_code == 200
    assert len(r_list.json()["progress_records"]) >= 1

    # Compare two analyses with differing lighting -> emits comparability warning
    monkeypatch.setattr(
        cv2.CascadeClassifier,
        "detectMultiScale",
        lambda self, *args, **kwargs: np.array([[60, 60, 160, 160]]),
    )
    a1 = client.post("/api/v1/skin-analysis", headers=hdr, json={"consent_given": True}).json()["analysis_id"]
    client.post(
        f"/api/v1/skin-analysis/{a1}/image",
        headers=hdr,
        files={"file": ("f1.jpg", _make_sharp_bright_image(360, 360), "image/jpeg")},
    )
    a2 = client.post("/api/v1/skin-analysis", headers=hdr, json={"consent_given": True}).json()["analysis_id"]
    # Darker (brightness ~65 vs ~160) -> still passes > 40, triggers >35 brightness diff warning
    dark_ok = np.full((360, 360, 3), 65, dtype=np.uint8)
    for y in range(20, 340, 12):
        cv2.line(dark_ok, (20, y), (340, y), (130, 130, 130), 2)
    client.post(
        f"/api/v1/skin-analysis/{a2}/image",
        headers=hdr,
        files={"file": ("f2.jpg", _encode_jpeg(dark_ok), "image/jpeg")},
    )
    r_cmp = client.get("/api/v1/skin-analysis/compare", headers=hdr, params={"left_id": a1, "right_id": a2})
    assert r_cmp.status_code == 200
    assert any("Lighting" in w for w in r_cmp.json()["comparability_warnings"])

    # Assistant unconfigured state is honest and attaches real SkinProfile + Ingredient context
    r_chat = client.post(
        "/api/v1/assistant/chat",
        headers=hdr,
        json={"message": "How does Niacinamide help my skin?"},
    )
    assert r_chat.status_code == 200
    body = r_chat.json()
    assert body["provider_status"] == "unavailable"
    assert body["context_attached"]["skin_profile"] is not None
    assert len(body["context_attached"]["matched_ingredients"]) >= 1
