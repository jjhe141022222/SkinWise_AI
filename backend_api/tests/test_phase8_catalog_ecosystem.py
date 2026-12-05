from app.db.init_db import seed_initial_data
from app.models.tables import Ingredient, Product


def _register_and_login(client, email: str):
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "StrongPass!2026", "full_name": "Phase8 User"},
    )
    r = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "StrongPass!2026"},
    )
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _login_admin(client):
    r = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@skinwise.ai", "password": "SkinWiseAdmin!2026"},
    )
    assert r.status_code == 200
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


def test_expanded_catalog_and_ingredient_monograph_coverage(db_session_factory, client):
    with db_session_factory() as db:
        ing_count = db.query(Ingredient).count()
        prod_count = db.query(Product).count()
        assert ing_count >= 35
        assert prod_count >= 25

        # Idempotency: running seed_initial_data again creates zero duplicates
        seed_initial_data(db)
        assert db.query(Ingredient).count() == ing_count
        assert db.query(Product).count() == prod_count

    r_facets = client.get("/api/v1/products/facets")
    assert r_facets.status_code == 200
    facets = r_facets.json()
    assert facets["total_visible_products"] >= 25
    assert len(facets["brands"]) >= 20
    assert len(facets["categories"]) >= 10


def test_product_discovery_search_filters_and_autocomplete(client):
    r_auto = client.get("/api/v1/products/autocomplete", params={"q": "Azarine"})
    assert r_auto.status_code == 200
    assert len(r_auto.json()["items"]) >= 1

    r_list = client.get(
        "/api/v1/products",
        params={"category": "Sunscreen", "max_price": 100000, "sort_by": "price_asc"},
    )
    assert r_list.status_code == 200
    items = r_list.json()
    assert len(items) >= 1
    assert all(p["price_amount"] <= 100000 for p in items)

    r_ing = client.get("/api/v1/products", params={"ingredient": "Centella"})
    assert r_ing.status_code == 200
    assert len(r_ing.json()) >= 2


def test_admin_ingestion_verification_and_rbac_protection(client):
    hdr_user = _register_and_login(client, "p8_normal@example.com")
    hdr_admin = _login_admin(client)

    # Ordinary users cannot call admin catalog endpoints or self-assign VERIFIED status
    assert client.get("/api/v1/admin/catalog/stats", headers=hdr_user).status_code == 403
    assert client.post("/api/v1/admin/catalog/ingest", headers=hdr_user, json={"source_name": "X", "items": []}).status_code == 403
    assert (
        client.post(
            "/api/v1/products",
            headers=hdr_user,
            json={
                "slug": "spoof-verified",
                "name": "Spoof",
                "brand": "Test",
                "category": "Serum",
                "record_status": "VERIFIED",
                "ingredients": ["Aqua", "Glycerin"],
            },
        ).status_code
        == 403
    )

    # Admin bulk JSON ingestion with duplicate & incomplete-data handling
    r_ing = client.post(
        "/api/v1/admin/catalog/ingest",
        headers=hdr_admin,
        json={
            "source_name": "Phase8 Admin Batch",
            "source_type": "json",
            "items": [
                {
                    "name": "Glad2Glow Blueberry Ceramide Moisturizer",
                    "brand": "glad2glow",
                    "category": "moisturizer",
                    "size_volume": "30 g",
                    "price_amount": 49000,
                    "currency": "IDR",
                    "raw_inci_text": "Aqua, Glycerin, Ceramide NP, Panthenol",
                },
                {
                    "name": "Glad2Glow Blueberry Ceramide Moisturizer",
                    "brand": "Glad2Glow",
                    "category": "Moisturizer",
                    "raw_inci_text": "Aqua, Glycerin",
                },
                {
                    "name": "Incomplete Test Balm",
                    "brand": "Studio Tropik",
                    "category": "Lip Care",
                    "raw_inci_text": "Aqua",
                },
            ],
        },
    )
    assert r_ing.status_code == 200
    ing_body = r_ing.json()
    assert ing_body["inserted_count"] == 2
    assert ing_body["duplicate_count"] == 1
    assert ing_body["review_required_count"] >= 1

    # Admin CSV ingestion
    csv_payload = "name,brand,category,price_amount,currency,raw_inci_text\nSoothing Toner,True to Skin,Toner,75000,IDR,\"Aqua, Glycerin, Centella Asiatica Extract\"\n"
    r_csv = client.post(
        "/api/v1/admin/catalog/ingest",
        headers=hdr_admin,
        json={"source_name": "Phase8 CSV Batch", "source_type": "csv", "csv_text": csv_payload},
    )
    assert r_csv.status_code == 200
    assert r_csv.json()["inserted_count"] == 1

    # Verification state transition: BPOM_VERIFIED requires registration number
    prods = client.get("/api/v1/products", params={"q": "Glad2Glow"}).json()
    pid = prods[0]["id"]
    assert (
        client.post(
            f"/api/v1/admin/catalog/products/{pid}/verify",
            headers=hdr_admin,
            json={"verification_state": "BPOM_VERIFIED", "verification_source": "BPOM CekBPOM"},
        ).status_code
        == 422
    )
    r_ver = client.post(
        f"/api/v1/admin/catalog/products/{pid}/verify",
        headers=hdr_admin,
        json={
            "verification_state": "BPOM_VERIFIED",
            "bpom_registration_number": "NA11230100999",
            "verification_source": "Admin Verified Test Fixture",
        },
    )
    assert r_ver.status_code == 200
    assert r_ver.json()["verification_state"] == "BPOM_VERIFIED"
    assert r_ver.json()["record_status"] == "VERIFIED"

    r_stats = client.get("/api/v1/admin/catalog/stats", headers=hdr_admin)
    assert r_stats.status_code == 200
    assert r_stats.json()["total_products"] >= 27


def test_private_user_submitted_product_isolation_across_discovery_compare_and_recommendations(client):
    hdr_a = _register_and_login(client, "p8_priv_a@example.com")
    hdr_b = _register_and_login(client, "p8_priv_b@example.com")
    _create_skin_profile(client, hdr_b)

    r_priv = client.post(
        "/api/v1/products",
        headers=hdr_a,
        json={
            "slug": "private-user-a-secret-serum",
            "name": "SecretPrivateSerumA",
            "brand": "PrivateBrandA",
            "category": "Serum",
            "record_status": "USER_SUBMITTED",
            "ingredients": ["Aqua", "Niacinamide", "Glycerin"],
        },
    )
    assert r_priv.status_code == 201
    priv_id = r_priv.json()["id"]

    # User B cannot see it in discovery, cannot fetch it directly, cannot compare it, and cannot receive it in recommendations
    list_b = client.get("/api/v1/products", headers=hdr_b, params={"q": "SecretPrivateSerumA"}).json()
    assert len(list_b) == 0
    assert client.get(f"/api/v1/products/{priv_id}", headers=hdr_b).status_code == 403

    pub_prods = client.get("/api/v1/products", params={"limit": 2}).json()
    assert (
        client.post(
            "/api/v1/products/compare",
            headers=hdr_b,
            json={"product_ids": [priv_id, pub_prods[0]["id"]]},
        ).status_code
        == 403
    )

    rec_b = client.post("/api/v1/recommendations/generate", headers=hdr_b, json={"max_limit": 50}).json()
    rec_ids = {r["product_id"] for r in rec_b["results"]}
    assert priv_id not in rec_ids


def test_recommendations_comparison_and_adaptive_routine_on_expanded_catalog(client):
    hdr = _register_and_login(client, "p8_e2e@example.com")
    _create_skin_profile(client, hdr)

    # Recommendations with budget filter & expanded catalog coverage
    r_rec = client.post(
        "/api/v1/recommendations/generate",
        headers=hdr,
        json={"max_price": 200000, "include_demo": False, "max_limit": 10},
    )
    assert r_rec.status_code == 200
    rec = r_rec.json()
    assert rec["status"] == "completed"
    assert rec["catalog_coverage"]["brands_represented"] >= 5
    assert all((item["price_amount"] or 0) <= 200000 for item in rec["results"])

    # Side-by-side comparison across two real catalog products
    p1 = rec["results"][0]["product_id"]
    p2 = rec["results"][1]["product_id"]
    r_cmp = client.post("/api/v1/products/compare", headers=hdr, json={"product_ids": [p1, p2]})
    assert r_cmp.status_code == 200
    cmp_body = r_cmp.json()
    assert len(cmp_body["products"]) == 2
    assert cmp_body["skin_profile_used"] is not None
    assert "shared_ingredients" in cmp_body

    # Routine generation using expanded catalog
    r_rt = client.post("/api/v1/routines/generate", headers=hdr, json={"save_routine": True})
    assert r_rt.status_code == 200
    assert r_rt.json()["status"] == "generated"
    assert len(r_rt.json()["am_steps"]) >= 1
