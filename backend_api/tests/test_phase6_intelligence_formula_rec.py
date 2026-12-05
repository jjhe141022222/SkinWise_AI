from app.services.formula.inci_parser import parse_formula_inci


def login_email(client, email: str):
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "StrongPass!2026", "full_name": "Phase6 User"},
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


def test_ingredient_intelligence_search_synonym_unknown_and_provenance(client):
    r_search = client.get("/api/v1/ingredients/search", params={"q": "Vitamin B3"})
    assert r_search.status_code == 200
    data = r_search.json()
    assert data["count"] >= 1
    niacinamide = next((x for x in data["items"] if x["inci_name"] == "NIACINAMIDE"), None)
    assert niacinamide is not None
    assert "data_source" in niacinamide
    assert "categories" in niacinamide
    assert isinstance(niacinamide["evidence_references"], list)

    r_detail = client.get("/api/v1/ingredients/niacinamide/intelligence")
    assert r_detail.status_code == 200
    assert r_detail.json()["inci_name"] == "NIACINAMIDE"

    r_analyze = client.post(
        "/api/v1/ingredients/analyze",
        json={"tokens": ["Niacinamide", "Vitamin B3", "UNKNOWN_BOTANICAL_XYZ"]},
    )
    assert r_analyze.status_code == 200
    items = r_analyze.json()["items"]
    assert len(items) == 3
    assert items[0]["matched"] is True and items[0]["match_method"] == "exact_inci"
    assert items[1]["matched"] is True and items[1]["match_method"] == "verified_synonym"
    assert items[2]["matched"] is False and items[2]["verification_status"] == "UNKNOWN"


def test_formula_inci_parser_preserves_hyphens_parens_order_and_duplicates():
    raw = "Aqua, 1,2-Hexanediol, Butyrospermum Parkii (Shea) Butter, Glycerin, 1,2-Hexanediol"
    parsed = parse_formula_inci(raw)
    texts = [i["original_text"] for i in parsed["items"]]
    assert texts == [
        "Aqua",
        "1,2-Hexanediol",
        "Butyrospermum Parkii (Shea) Butter",
        "Glycerin",
        "1,2-Hexanediol",
    ]
    assert parsed["items"][4]["is_duplicate"] is True


def test_formula_analysis_interactions_profile_personalization_and_idor(client):
    assert client.post("/api/v1/formula/analyze", json={"raw_inci_text": "Aqua, Glycerin"}).status_code == 401

    hdr_a = login_email(client, "formula_a@example.com")
    hdr_b = login_email(client, "formula_b@example.com")

    # Blank payload guard
    assert client.post("/api/v1/formula/analyze", headers=hdr_a, json={"raw_inci_text": " "}).status_code == 422

    create_skin_profile(client, hdr_a)

    r_ana = client.post(
        "/api/v1/formula/analyze",
        headers=hdr_a,
        json={
            "product_name": "Test Active Serum",
            "raw_inci_text": "Aqua, Niacinamide, Ceramide NP, Salicylic Acid, Retinol, Parfum, MysteryRootX",
            "use_skin_profile": True,
        },
    )
    assert r_ana.status_code == 200
    body = r_ana.json()
    aid = body["analysis_id"]
    assert body["skin_profile_id"] is not None
    assert "MysteryRootX" in body["unknown_ingredients"]
    classifications = {ix["classification"] for ix in body["interactions"]}
    assert "supported_synergy" in classifications
    assert "context_dependent_formulation" in classifications
    assert len(body["personalized_notes"]) >= 1

    # History & IDOR 403
    r_hist = client.get("/api/v1/formula/history", headers=hdr_a)
    assert r_hist.status_code == 200
    assert r_hist.json()["count"] >= 1

    assert client.get(f"/api/v1/formula/{aid}", headers=hdr_a).status_code == 200
    assert client.get(f"/api/v1/formula/{aid}", headers=hdr_b).status_code == 403


def test_recommendations_profile_guard_scoring_cautions_and_idor(client):
    assert client.post("/api/v1/recommendations/generate", json={}).status_code == 401

    hdr_no_prof = login_email(client, "rec_noprof@example.com")
    r_no_prof = client.post("/api/v1/recommendations/generate", headers=hdr_no_prof, json={})
    assert r_no_prof.status_code == 200
    assert r_no_prof.json()["status"] == "insufficient_profile"
    assert r_no_prof.json()["results"] == []

    hdr_a = login_email(client, "rec_a@example.com")
    hdr_b = login_email(client, "rec_b@example.com")
    create_skin_profile(client, hdr_a)

    r_gen = client.post("/api/v1/recommendations/generate", headers=hdr_a, json={"max_limit": 10})
    assert r_gen.status_code == 200
    rec_run = r_gen.json()
    assert rec_run["status"] == "completed"
    assert rec_run["skin_profile_id"] is not None
    assert len(rec_run["results"]) >= 1

    first = rec_run["results"][0]
    assert 0 <= first["total_score"] <= 100
    breakdown = first["score_breakdown"]
    assert breakdown["skin_profile_relevance"]["max"] == 25
    assert breakdown["concern_relevance"]["max"] == 25
    assert breakdown["goal_relevance"]["max"] == 20
    assert breakdown["ingredient_suitability"]["max"] == 15
    assert breakdown["sensitivity_caution"]["max"] == 10
    assert breakdown["data_completeness"]["max"] == 5

    # IDOR 403 protection
    rec_id = rec_run["id"]
    assert client.get(f"/api/v1/recommendations/{rec_id}", headers=hdr_a).status_code == 200
    assert client.get(f"/api/v1/recommendations/{rec_id}", headers=hdr_b).status_code == 403
