import io
import cv2
import numpy as np
import pytest

from app.services.ocr.confidence import InciNormalizerAndMatcher, compare_engine_tokens
from app.services.ocr.preprocessing import ImagePreprocessor, validate_image_bytes
from app.services.ocr.text_detection import InciExtractor


def make_jpeg_bytes(lines):
    img = np.full((380, 760, 3), 245, dtype=np.uint8)
    y = 70
    for ln in lines:
        cv2.putText(img, ln, (35, y), cv2.FONT_HERSHEY_SIMPLEX, 0.72, (25, 25, 25), 2, cv2.LINE_AA)
        y += 46
    ok, buf = cv2.imencode(".jpg", img)
    assert ok
    return buf.tobytes()


def login_user(client, email: str):
    client.post("/api/v1/auth/register", json={"email": email, "password": "StrongPass!2026", "full_name": "Scan User"})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": "StrongPass!2026"})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_invalid_image_and_quality_checks():
    with pytest.raises(ValueError):
        validate_image_bytes(b"NOT_A_REAL_JPEG_CONTENT_SPOOF")

    prep = ImagePreprocessor()
    tiny_dark = np.full((120, 120, 3), 15, dtype=np.uint8)
    rep = prep.assess_quality(tiny_dark)
    assert rep.suitable is False
    assert len(rep.issues) >= 2


def test_inci_parsing_parentheses_locants_and_matching(db_session_factory):
    ext = InciExtractor()
    parsed = ext.extract(
        "PRODUCT TITLE\nINGREDIENTS:\nAqua, 1,2-Hexanediol, Vitamin B3, Tocopherol (Vitamin E, Natural), UnknownBotanical X.\nHOW TO USE: Apply daily."
    )
    tokens = parsed["tokens"]
    assert tokens == ["Aqua", "1,2-Hexanediol", "Vitamin B3", "Tocopherol (Vitamin E, Natural)", "UnknownBotanical X"]

    with db_session_factory() as db:
        matcher = InciNormalizerAndMatcher(db=db)
        m1 = matcher.match_token("Aqua", 0.99, 1)
        m2 = matcher.match_token("Vitamin B3", 0.97, 2)
        m3 = matcher.match_token("Niacinamde", 0.70, 3)
        m4 = matcher.match_token("UnknownBotanical X", 0.95, 4)

        assert m1["verification_status"] == "EXACT_MATCH"
        assert m1["matched_ingredient_id"] == "aqua"
        assert m2["verification_status"] == "VERIFIED_SYNONYM"
        assert m2["matched_ingredient_id"] == "niacinamide"
        assert m3["verification_status"] == "PROBABLE_MATCH"
        assert m3["needs_review"] is True
        assert m4["verification_status"] == "UNKNOWN"
        assert m4["needs_review"] is True

    disputed = compare_engine_tokens(["Aqua", "Niacinamide"], ["Aqua", "Niacinam1de"])
    assert len(disputed) == 1
    assert disputed[0]["primary_reading"] == "Niacinamide"


def test_full_scan_multi_image_ocr_correction_confirm_and_idor(client):
    hdr_a = login_user(client, "scana@example.com")
    hdr_b = login_user(client, "scanb@example.com")

    r_scan = client.post("/api/v1/scans", headers=hdr_a, json={"input_method": "camera"})
    assert r_scan.status_code == 201
    scan_id = r_scan.json()["id"]

    r_bad = client.post(
        f"/api/v1/scans/{scan_id}/images",
        headers=hdr_a,
        data={"capture_category": "ingredient_label", "image_order": "1"},
        files={"file": ("fake.jpg", io.BytesIO(b"not-a-jpeg-file-123456"), "image/jpeg")},
    )
    assert r_bad.status_code == 400

    front_bytes = make_jpeg_bytes(["SKINWISE BARRIER CREAM", "50 ML"])
    label_bytes = make_jpeg_bytes(["INGREDIENTS:", "Aqua, Glycerin, Niacinamide, UnknownHerb Extract"])

    r_up1 = client.post(
        f"/api/v1/scans/{scan_id}/images",
        headers=hdr_a,
        data={"capture_category": "front", "image_order": "1"},
        files={"file": ("front.jpg", io.BytesIO(front_bytes), "image/jpeg")},
    )
    assert r_up1.status_code == 201

    r_up2 = client.post(
        f"/api/v1/scans/{scan_id}/images",
        headers=hdr_a,
        data={"capture_category": "ingredient_label", "image_order": "2"},
        files={"file": ("label.jpg", io.BytesIO(label_bytes), "image/jpeg")},
    )
    assert r_up2.status_code == 201
    img_id = r_up2.json()["image_id"]

    assert client.get(f"/api/v1/scans/{scan_id}/images/{img_id}/content", headers=hdr_a).status_code == 200
    assert client.get(f"/api/v1/scans/{scan_id}/images/{img_id}/content", headers=hdr_b).status_code == 403

    r_proc = client.post(f"/api/v1/scans/{scan_id}/process?sync=true", headers=hdr_a)
    assert r_proc.status_code == 200
    assert r_proc.json()["status"] == "completed"

    exts = client.get(f"/api/v1/scans/{scan_id}/extractions", headers=hdr_a).json()
    assert len(exts) == 1
    tokens = exts[0]["tokens"]
    assert len(tokens) >= 3
    assert any("niacinamide" in (t.get("matched_ingredient_id") or "") for t in tokens)

    r_patch = client.patch(
        f"/api/v1/scans/{scan_id}/ingredients/0",
        headers=hdr_a,
        json={"corrected_text": "Aqua"},
    )
    assert r_patch.status_code == 200
    assert r_patch.json()["tokens"][0]["verification_status"] == "USER_CORRECTED"

    r_conf = client.post(
        f"/api/v1/scans/{scan_id}/confirm",
        headers=hdr_a,
        json={"product_name": "Unknown Test Cream", "save_as_unknown_product": True},
    )
    assert r_conf.status_code == 200
    assert r_conf.json()["product_state"] == "USER_SUBMITTED"
    assert r_conf.json()["product_id"] is not None

    r_bc = client.post("/api/v1/barcodes/lookup", json={"code": "8994162001671"})
    assert r_bc.status_code == 200
    assert r_bc.json()["status"] == "CATALOG_MATCHED"
    assert r_bc.json()["bpom_verified"] is False

    r_bc_unk = client.post("/api/v1/barcodes/lookup", json={"code": "0000000000000"})
    assert r_bc_unk.status_code == 200
    assert r_bc_unk.json()["status"] == "UNKNOWN_BARCODE"


def test_confirm_scan_barcode_incomplete_idor_idempotency_and_unknown_flags(client, db_session_factory):
    from app.models.tables import Product, ProductScan

    client.post("/api/v1/auth/register", json={"email": "conf_a@example.com", "password": "StrongPass!2026", "full_name": "Confirm User A"})
    tok_a = client.post("/api/v1/auth/login", json={"email": "conf_a@example.com", "password": "StrongPass!2026"}).json()["access_token"]
    hdr_a = {"Authorization": f"Bearer {tok_a}"}

    client.post("/api/v1/auth/register", json={"email": "conf_b@example.com", "password": "StrongPass!2026", "full_name": "Confirm User B"})
    tok_b = client.post("/api/v1/auth/login", json={"email": "conf_b@example.com", "password": "StrongPass!2026"}).json()["access_token"]
    hdr_b = {"Authorization": f"Bearer {tok_b}"}

    # 1. Nonexistent scan -> 404
    assert client.post("/api/v1/scans/nonexistent-scan-id/confirm", headers=hdr_a, json={}).status_code == 404

    # 2. Incomplete scan (pending_ocr) -> 409 SCAN_NOT_COMPLETED
    r_inc = client.post("/api/v1/scans", headers=hdr_a, json={"input_method": "camera"})
    assert r_inc.status_code == 201
    inc_id = r_inc.json()["id"]
    assert client.post(f"/api/v1/scans/{inc_id}/confirm", headers=hdr_a, json={}).status_code == 409

    # 3. Completed barcode scan without OcrExtraction -> can be confirmed cleanly
    user_a_id = client.get("/api/v1/auth/me", headers=hdr_a).json()["id"]
    with db_session_factory() as db:
        bc_scan = ProductScan(
            user_id=user_a_id,
            input_method="barcode",
            detected_barcode="8994887000203",
            status="completed",
            product_state="AWAITING_CONFIRMATION",
        )
        db.add(bc_scan)
        db.commit()
        bc_scan_id = bc_scan.id

    # IDOR: User B cannot confirm User A's scan (403)
    assert client.post(f"/api/v1/scans/{bc_scan_id}/confirm", headers=hdr_b, json={}).status_code == 403

    # Confirm without saving unknown product first
    r_conf_nosave = client.post(
        f"/api/v1/scans/{bc_scan_id}/confirm",
        headers=hdr_a,
        json={"save_as_unknown_product": False},
    )
    assert r_conf_nosave.status_code == 200
    assert r_conf_nosave.json()["status"] == "confirmed"
    assert r_conf_nosave.json()["product_id"] is None
    assert r_conf_nosave.json()["product_state"] == "UNKNOWN_PRODUCT"
    assert r_conf_nosave.json()["bpom_verified"] is False

    # Confirm with save_as_unknown_product=True -> creates USER_SUBMITTED product once
    r_conf_save = client.post(
        f"/api/v1/scans/{bc_scan_id}/confirm",
        headers=hdr_a,
        json={"product_name": "Barcode Scanned Gel", "brand": "Local Brand", "category": "Cleanser", "save_as_unknown_product": True},
    )
    assert r_conf_save.status_code == 200
    pid = r_conf_save.json()["product_id"]
    assert pid is not None
    assert r_conf_save.json()["product_state"] == "USER_SUBMITTED"
    assert r_conf_save.json()["bpom_verified"] is False

    # Repeated confirmation does NOT create duplicate products or scans
    r_conf_repeat = client.post(
        f"/api/v1/scans/{bc_scan_id}/confirm",
        headers=hdr_a,
        json={"product_name": "Different Name Ignored", "save_as_unknown_product": True},
    )
    assert r_conf_repeat.status_code == 200
    assert r_conf_repeat.json()["product_id"] == pid

    with db_session_factory() as db:
        assert db.query(Product).filter(Product.id == pid).one().record_status == "USER_SUBMITTED"
        assert db.query(ProductScan).filter(ProductScan.id == bc_scan_id).count() == 1
