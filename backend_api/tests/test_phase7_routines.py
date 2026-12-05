from app.models.tables import Product, ProductIngredient


def login_email(client, email: str):
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "StrongPass!2026", "full_name": "Routine User"},
    )
    r = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "StrongPass!2026"},
    )
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def create_skin_profile(client, headers):
    r_draft = client.post(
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
    assert r_draft.status_code == 201
    aid = r_draft.json()["assessment_id"]
    r_upd = client.put(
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
            "reaction_history": ["Stinging with 10% glycolic toner"],
        },
    )
    assert r_upd.status_code == 200
    r_comp = client.post(f"/api/v1/skin-assessment/{aid}/complete", headers=headers)
    assert r_comp.status_code == 200
    return r_comp.json()["profile"]


def test_routine_generation_requires_profile_and_generates_am_pm(client):
    assert client.post("/api/v1/routines/generate", json={}).status_code == 401

    hdr_no_prof = login_email(client, "rt_noprof@example.com")
    r_no = client.post("/api/v1/routines/generate", headers=hdr_no_prof, json={})
    assert r_no.status_code == 200
    assert r_no.json()["status"] == "insufficient_profile"

    hdr_a = login_email(client, "rt_gen@example.com")
    create_skin_profile(client, hdr_a)

    r_gen = client.post("/api/v1/routines/generate", headers=hdr_a, json={"save_routine": True})
    assert r_gen.status_code == 200
    body = r_gen.json()
    assert body["status"] == "generated"
    assert body["routine_id"] is not None
    assert "bukan diagnosis medis" in body["disclaimer"]
    assert "why_generated" in body["explanation"]
    assert len(body["am_steps"]) >= 1 or len(body["pm_steps"]) >= 1


def test_routine_crud_layering_safety_and_frequency_validation(client, db_session_factory):
    hdr_a = login_email(client, "rt_safe_a@example.com")
    hdr_b = login_email(client, "rt_safe_b@example.com")
    create_skin_profile(client, hdr_a)

    # Seed two test products with exfoliant + retinoid + parfum + niacinamide/ascorbic + insufficient INCI
    with db_session_factory() as db:
        p1 = Product(
            slug="p7-exf-parfum",
            name="Phase7 Exfoliant Parfum",
            brand="TestBrand",
            category="Exfoliant",
            record_status="DEMO",
        )
        p2 = Product(
            slug="p7-retinol-exf",
            name="Phase7 Retinol Exfoliant",
            brand="TestBrand",
            category="Treatment",
            record_status="DEMO",
        )
        p3 = Product(
            slug="p7-empty-inci",
            name="Phase7 Empty INCI",
            brand="TestBrand",
            category="Sunscreen",
            record_status="UNVERIFIED",
        )
        db.add_all([p1, p2, p3])
        db.flush()
        for idx, tok in enumerate(["AQUA", "SALICYLIC ACID", "NIACINAMIDE", "PARFUM"], start=1):
            db.add(ProductIngredient(product_id=p1.id, ingredient_order=idx, raw_ocr_text=tok, normalized_inci_name=tok))
        for idx, tok in enumerate(["AQUA", "RETINOL", "GLYCOLIC ACID", "ASCORBIC ACID"], start=1):
            db.add(ProductIngredient(product_id=p2.id, ingredient_order=idx, raw_ocr_text=tok, normalized_inci_name=tok))
        db.add(ProductIngredient(product_id=p3.id, ingredient_order=1, raw_ocr_text="AQUA", normalized_inci_name="AQUA"))
        db.commit()
        p1_id, p2_id, p3_id = p1.id, p2.id, p3.id

    # Invalid frequency rejected (422)
    r_bad_freq = client.post(
        "/api/v1/routines",
        headers=hdr_a,
        json={
            "name": "Bad Freq",
            "time_of_day": "AM",
            "steps": [{"product_id": p1_id, "routine_period": "AM", "step_order": 1, "category": "Exfoliant", "frequency": "Every hour"}],
        },
    )
    assert r_bad_freq.status_code == 422

    # Create routine with Sunscreen placed BEFORE Moisturizer/Exfoliant -> triggers layering_warnings + whole-routine safety findings
    r_create = client.post(
        "/api/v1/routines",
        headers=hdr_a,
        json={
            "name": "Full Safety Check Routine",
            "time_of_day": "AM",
            "steps": [
                {"product_id": p3_id, "routine_period": "AM", "step_order": 1, "category": "Sunscreen", "frequency": "Every morning"},
                {"product_id": p1_id, "routine_period": "AM", "step_order": 2, "category": "Exfoliant", "frequency": "Daily"},
                {"product_id": p2_id, "routine_period": "PM", "step_order": 1, "category": "Treatment", "frequency": "Daily"},
            ],
        },
    )
    assert r_create.status_code == 201
    rt = r_create.json()
    rt_id = rt["id"]
    assert len(rt["layering_warnings"]) >= 1
    rule_ids = {f["rule_id"] for f in rt["safety_findings"]}
    assert "conflict_multiple_exfoliants" in rule_ids
    assert "caution_retinoid_plus_exfoliant" in rule_ids
    assert "info_niacinamide_ascorbic_context" in rule_ids
    assert "sensitivity_profile_match" in rule_ids
    assert "frequency_daily_strong_active" in rule_ids
    assert "data_insufficient_inci" in rule_ids

    # Activate / deactivate
    assert client.post(f"/api/v1/routines/{rt_id}/deactivate", headers=hdr_a).json()["is_active"] is False
    assert client.post(f"/api/v1/routines/{rt_id}/activate", headers=hdr_a).json()["is_active"] is True

    # IDOR checks (User B cannot access/update/analyze)
    assert client.get(f"/api/v1/routines/{rt_id}", headers=hdr_b).status_code == 403
    assert client.put(f"/api/v1/routines/{rt_id}", headers=hdr_b, json={"name": "Hijack"}).status_code == 403
    assert client.post(f"/api/v1/routines/{rt_id}/analyze", headers=hdr_b).status_code == 403


def test_routine_daily_tracking_undo_skip_and_history_preservation(client, db_session_factory):
    hdr_a = login_email(client, "rt_track_a@example.com")
    hdr_b = login_email(client, "rt_track_b@example.com")

    with db_session_factory() as db:
        prod = Product(
            slug="p7-cleanser",
            name="Phase7 Gentle Cleanser",
            brand="TestBrand",
            category="Cleanser",
            record_status="DEMO",
        )
        db.add(prod)
        db.commit()
        prod_id = prod.id

    r_create = client.post(
        "/api/v1/routines",
        headers=hdr_a,
        json={
            "name": "Tracking Routine",
            "time_of_day": "AM",
            "steps": [
                {"product_id": prod_id, "routine_period": "AM", "step_order": 1, "category": "Cleanser", "frequency": "Daily"},
            ],
        },
    )
    assert r_create.status_code == 201
    rt_id = r_create.json()["id"]
    step_id = r_create.json()["steps"][0]["id"]

    # Today's checklist
    r_today = client.get("/api/v1/routines/today", headers=hdr_a, params={"timezone_name": "Asia/Jakarta"})
    assert r_today.status_code == 200
    assert r_today.json()["summary"]["total_steps"] >= 1

    # Complete step
    r_log = client.post(
        f"/api/v1/routines/{rt_id}/logs",
        headers=hdr_a,
        json={"step_id": step_id, "completion_status": "completed", "user_notes": "Felt gentle"},
    )
    assert r_log.status_code == 201
    log_id = r_log.json()["id"]
    assert r_log.json()["completed_at"] is not None
    assert r_log.json()["daily_completion_percentage"] == 100.0

    # IDOR on log update
    assert client.put(
        f"/api/v1/routines/logs/{log_id}",
        headers=hdr_b,
        json={"completion_status": "skipped"},
    ).status_code == 403

    # Undo step -> pending clears completed_at
    r_undo = client.put(
        f"/api/v1/routines/logs/{log_id}",
        headers=hdr_a,
        json={"completion_status": "pending"},
    )
    assert r_undo.status_code == 200
    assert r_undo.json()["completed_at"] is None
    assert r_undo.json()["daily_completion_percentage"] == 0.0

    # Edit routine steps -> historical daily log remains preserved
    client.put(f"/api/v1/routines/{rt_id}", headers=hdr_a, json={"steps": []})
    r_hist = client.get(f"/api/v1/routines/{rt_id}/logs", headers=hdr_a)
    assert r_hist.status_code == 200
    assert r_hist.json()["count"] >= 1
