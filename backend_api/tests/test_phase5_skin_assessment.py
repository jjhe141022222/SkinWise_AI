import io
import cv2
import numpy as np


def login_email(client, email: str):
    client.post("/api/v1/auth/register", json={"email": email, "password": "StrongPass!2026", "full_name": "Skin User"})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": "StrongPass!2026"})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_questionnaire_draft_resume_complete_and_profile_history(client):
    assert client.get("/api/v1/skin-assessment/current").status_code == 401

    r_q = client.get("/api/v1/skin-assessment/questions")
    assert r_q.status_code == 200
    assert r_q.json()["version"] == "2026.1"

    hdr_a = login_email(client, "skina@example.com")
    hdr_b = login_email(client, "skinb@example.com")

    # Save partial draft (Step 1)
    r_draft = client.post(
        "/api/v1/skin-assessment",
        headers=hdr_a,
        json={
            "current_step": 1,
            "selected_skin_type": "Uncertain",
            "oiliness": "High",
            "dryness_tightness": "Mild",
            "reported_sensitivity": "High",
            "concerns": [],
            "goals": [],
        },
    )
    assert r_draft.status_code == 201
    aid = r_draft.json()["assessment_id"]

    # Completing without concerns/goals rejected (422)
    assert client.post(f"/api/v1/skin-assessment/{aid}/complete", headers=hdr_a).status_code == 422

    # Resume incomplete draft
    r_cur = client.get("/api/v1/skin-assessment/current", headers=hdr_a)
    assert r_cur.status_code == 200
    assert r_cur.json()["assessment"]["assessment_id"] == aid

    # IDOR: User B cannot update or complete User A's draft
    assert client.put(f"/api/v1/skin-assessment/{aid}", headers=hdr_b, json={"current_step": 2}).status_code == 403
    assert client.post(f"/api/v1/skin-assessment/{aid}/complete", headers=hdr_b).status_code == 403

    # Update with valid concerns, goals & sensitivities (habits omitted -> optional)
    r_upd = client.put(
        f"/api/v1/skin-assessment/{aid}",
        headers=hdr_a,
        json={
            "current_step": 5,
            "selected_skin_type": "Uncertain",
            "oiliness": "High",
            "dryness_tightness": "Mild",
            "reported_sensitivity": "High",
            "concerns": ["Acne and breakouts", "Redness"],
            "goals": ["Support skin barrier care", "Reduce the appearance of blemishes"],
            "sensitivities": ["Synthetic Fragrance / Parfum"],
            "reaction_history": ["Stinging with 10% glycolic toner"],
        },
    )
    assert r_upd.status_code == 200

    # Complete & generate explainable profile
    r_comp = client.post(f"/api/v1/skin-assessment/{aid}/complete", headers=hdr_a)
    assert r_comp.status_code == 200
    body = r_comp.json()
    prof = body["profile"]
    assert "Perlu evaluasi lebih lanjut" in prof["primary_skin_type"]
    assert len(prof["ingredient_cautions"]) >= 2
    assert len(prof["profile_explanation"]) >= 2
    assert "bukan diagnosis medis" in body["disclaimer"]

    # Profile retrieval & IDOR protection
    prof_id = prof["id"]
    assert client.get("/api/v1/skin-profile", headers=hdr_a).json()["profile"]["id"] == prof_id
    assert client.get(f"/api/v1/skin-profile/{prof_id}", headers=hdr_b).status_code == 403

    # History preserves completed record
    hist = client.get("/api/v1/skin-assessment/history", headers=hdr_a).json()
    assert len(hist) >= 1 and hist[0]["status"] == "completed"


def test_optional_skin_image_consent_validation_and_honesty(client):
    hdr_a = login_email(client, "skinimg@example.com")
    r_draft = client.post(
        "/api/v1/skin-assessment",
        headers=hdr_a,
        json={"current_step": 1, "selected_skin_type": "Normal", "consent_given": False},
    )
    aid = r_draft.json()["assessment_id"]

    img = np.full((320, 320, 3), 180, dtype=np.uint8)
    ok, buf = cv2.imencode(".jpg", img)
    assert ok

    # Rejected without consent
    r_no_c = client.post(
        f"/api/v1/skin-assessment/{aid}/images",
        headers=hdr_a,
        data={"view_angle": "front", "consent_given": "false"},
        files={"file": ("face.jpg", io.BytesIO(buf.tobytes()), "image/jpeg")},
    )
    assert r_no_c.status_code == 400

    # Spoofed MIME rejected
    r_bad = client.post(
        f"/api/v1/skin-assessment/{aid}/images",
        headers=hdr_a,
        data={"view_angle": "front", "consent_given": "true"},
        files={"file": ("bad.jpg", io.BytesIO(b"spoofed-content-123456"), "image/jpeg")},
    )
    assert r_bad.status_code == 400

    # Valid upload succeeds with honest quality_check_only_no_diagnostic_model status
    r_ok = client.post(
        f"/api/v1/skin-assessment/{aid}/images",
        headers=hdr_a,
        data={"view_angle": "front", "consent_given": "true"},
        files={"file": ("face.jpg", io.BytesIO(buf.tobytes()), "image/jpeg")},
    )
    assert r_ok.status_code == 201
    assert r_ok.json()["image_analysis_status"] == "quality_check_only_no_diagnostic_model"
