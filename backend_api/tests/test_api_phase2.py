def register_and_login(client, email: str, password: str = "StrongPass!2026", full_name: str = "Test User"):
    r_reg = client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": password, "full_name": full_name},
    )
    assert r_reg.status_code == 201, r_reg.text
    r_login = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r_login.status_code == 200, r_login.text
    return r_login.json()


def test_health_and_openapi(client):
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["database"] == "connected"
    r_doc = client.get("/api/v1/openapi.json")
    assert r_doc.status_code == 200


def test_auth_lifecycle_and_refresh_rotation(client):
    tokens = register_and_login(client, "alice@example.com", full_name="Alice Derm")
    headers = {"Authorization": f"Bearer {tokens['access_token']}"}

    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "alice@example.com"
    assert me.json()["role"] == "USER"

    r_ref = client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert r_ref.status_code == 200
    new_tokens = r_ref.json()
    assert new_tokens["refresh_token"] != tokens["refresh_token"]

    r_reuse = client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert r_reuse.status_code == 401

    r_out = client.post("/api/v1/auth/logout", json={"refresh_token": new_tokens["refresh_token"]})
    assert r_out.status_code == 200
    r_after = client.post("/api/v1/auth/refresh", json={"refresh_token": new_tokens["refresh_token"]})
    assert r_after.status_code == 401


def test_invalid_token_and_rbac(client):
    assert client.get("/api/v1/auth/me").status_code == 401
    assert client.get("/api/v1/auth/me", headers={"Authorization": "Bearer bad.jwt.token"}).status_code == 401

    user_tokens = register_and_login(client, "bob@example.com", full_name="Bob User")
    r_admin_only = client.get(
        "/api/v1/users",
        headers={"Authorization": f"Bearer {user_tokens['access_token']}"},
    )
    assert r_admin_only.status_code == 403

    admin_login = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@skinwise.ai", "password": "SkinWiseAdmin!2026"},
    )
    assert admin_login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}
    r_users = client.get("/api/v1/users", headers=admin_headers)
    assert r_users.status_code == 200
    assert len(r_users.json()) >= 2


def test_cross_user_isolation_idor(client):
    tok_a = register_and_login(client, "usera@example.com", full_name="User A")
    tok_b = register_and_login(client, "userb@example.com", full_name="User B")
    hdr_a = {"Authorization": f"Bearer {tok_a['access_token']}"}
    hdr_b = {"Authorization": f"Bearer {tok_b['access_token']}"}

    col_a = client.post(
        "/api/v1/collections",
        headers=hdr_a,
        json={"custom_name": "Alice Private Serum", "category": "Serum", "pao_months": 12},
    )
    assert col_a.status_code == 201
    col_id = col_a.json()["id"]

    rt_a = client.post("/api/v1/routines", headers=hdr_a, json={"name": "Alice PM", "time_of_day": "PM"})
    assert rt_a.status_code == 201
    rt_id = rt_a.json()["id"]

    as_a = client.post(
        "/api/v1/assessments",
        headers=hdr_a,
        json={"consent_given": True, "oiliness": "Balanced"},
    )
    assert as_a.status_code == 201
    as_id = as_a.json()["id"]

    sc_a = client.post(
        "/api/v1/scans",
        headers=hdr_a,
        json={"input_method": "manual", "raw_text": "Aqua, Glycerin"},
    )
    assert sc_a.status_code == 201
    sc_id = sc_a.json()["id"]

    assert client.delete(f"/api/v1/collections/{col_id}", headers=hdr_b).status_code == 403
    assert client.delete(f"/api/v1/routines/{rt_id}", headers=hdr_b).status_code == 403
    assert client.get(f"/api/v1/assessments/{as_id}", headers=hdr_b).status_code == 403
    assert client.get(f"/api/v1/scans/{sc_id}", headers=hdr_b).status_code == 403


def test_products_ingredients_and_evidence(client):
    r_ing = client.get("/api/v1/ingredients?q=Niacinamide")
    assert r_ing.status_code == 200
    assert any(i["inci_name"] == "NIACINAMIDE" for i in r_ing.json())

    r_ev = client.get("/api/v1/evidence?ingredient_id=niacinamide")
    assert r_ev.status_code == 200
    assert len(r_ev.json()) >= 1

    r_bc = client.get("/api/v1/products/barcode/8994162001671")
    assert r_bc.status_code == 200
    assert r_bc.json()["brand"] == "SKINTIFIC"

    tok = register_and_login(client, "creator@example.com")
    hdr = {"Authorization": f"Bearer {tok['access_token']}"}
    r_create = client.post(
        "/api/v1/products",
        headers=hdr,
        json={
            "slug": "custom-barrier-test",
            "name": "Custom Barrier Test Cream",
            "brand": "UserBrand",
            "category": "Moisturizer",
            "barcode_value": "9998887776665",
            "ingredients": ["Aqua", "Glycerin", "Panthenol"],
        },
    )
    assert r_create.status_code == 201
    assert len(r_create.json()["ingredients"]) == 3

    r_dup = client.post(
        "/api/v1/products",
        headers=hdr,
        json={
            "slug": "custom-barrier-test",
            "name": "Dup",
            "brand": "UserBrand",
            "category": "Moisturizer",
        },
    )
    assert r_dup.status_code == 409


def test_validation_and_payload_limit(client):
    r_weak = client.post(
        "/api/v1/auth/register",
        json={"email": "weak@example.com", "password": "123", "full_name": "Weak"},
    )
    assert r_weak.status_code == 422

    tok = register_and_login(client, "consent@example.com")
    r_no_consent = client.post(
        "/api/v1/assessments",
        headers={"Authorization": f"Bearer {tok['access_token']}"},
        json={"consent_given": False},
    )
    assert r_no_consent.status_code == 400

    r_big = client.post(
        "/api/v1/auth/login",
        headers={"Content-Length": "99999999"},
        json={"email": "a@example.com", "password": "x"},
    )
    assert r_big.status_code == 413
