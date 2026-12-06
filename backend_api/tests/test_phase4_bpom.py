from datetime import date, datetime, timedelta, timezone

from app.models.tables import BpomSourceSnapshot, BpomVerificationAudit
from app.services.bpom.matching_service import normalize_nie, validate_nie_for_category
from app.services.bpom.official_provider import OfficialSatuDataProvider
from app.services.bpom.schemas import BpomCategoryCode


def login_email(client, email: str, password: str = "StrongPass!2026"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password, "full_name": "BPOM User"})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_nie_normalization_and_category_validation():
    assert normalize_nie("NA 182O010787I") == "NA18200107871"
    assert validate_nie_for_category("NA18200107871", BpomCategoryCode.KO) is True
    assert validate_nie_for_category("NA18200107871", BpomCategoryCode.OB) is False
    assert validate_nie_for_category("DBL123456789012", BpomCategoryCode.OB) is True


def test_unconfigured_source_returns_source_unavailable(client):
    hdr = login_email(client, "bpom_unconf@example.com")
    r_stat = client.get("/api/v1/bpom/source-status")
    assert r_stat.status_code == 200
    assert r_stat.json()["official_satudata_configured"] is False

    r_ver = client.post(
        "/api/v1/bpom/verify",
        headers=hdr,
        json={"registration_number": "NA18200107871", "category_code": "KO"},
    )
    assert r_ver.status_code == 200
    data = r_ver.json()
    assert data["verification_status"] == "SOURCE_UNAVAILABLE"
    assert data["official_portal_url"] == "https://cekbpom.pom.go.id/"


def test_admin_sync_and_all_bpom_statuses_with_idor(client, db_session_factory):
    hdr_user = login_email(client, "bpom_user@example.com")
    hdr_other = login_email(client, "bpom_other@example.com")
    hdr_admin = {
        "Authorization": f"Bearer {client.post('/api/v1/auth/login', json={'email': 'admin@skinwise.ai', 'password': 'SkinWiseAdmin!2026'}).json()['access_token']}"
    }

    # Regular USER cannot trigger admin sync
    assert client.post("/api/v1/admin/bpom/sync", headers=hdr_user, json={"records": []}).status_code == 403

    now = datetime.now(timezone.utc)
    # Admin syncs 3 reference records (active, expired, and drug category OB)
    r_sync = client.post(
        "/api/v1/admin/bpom/sync",
        headers=hdr_admin,
        json={
            "sync_mode": "incremental",
            "dataset_version": "test-snap-v1",
            "source_updated_at": now.isoformat(),
            "records": [
                {
                    "registration_number": "NA18200107871",
                    "product_name": "5% Niacinamide Moisture Sabi Beet Serum",
                    "brand": "SOMETHINC",
                    "category_code": "KO",
                    "registration_status": "Terbit",
                    "expiration_date": (date.today() + timedelta(days=365)).isoformat(),
                    "manufacturer_name": "PT Royal Pesona Indonesia",
                },
                {
                    "registration_number": "NA18150100999",
                    "product_name": "Legacy Expired Cream",
                    "brand": "OldBrand",
                    "category_code": "KO",
                    "registration_status": "Kedaluwarsa",
                    "expiration_date": "2022-01-01",
                },
                {
                    "registration_number": "DBL999999999999",
                    "product_name": "Obat Contoh Tablet",
                    "brand": "PharmaTest",
                    "category_code": "OB",
                    "registration_status": "Terbit",
                },
            ],
        },
    )
    assert r_sync.status_code == 200
    assert r_sync.json()["records_inserted"] == 3

    # 1. Exact NIE + matching product -> VERIFIED
    r_v = client.post(
        "/api/v1/bpom/verify",
        headers=hdr_user,
        json={"registration_number": "NA182O010787I", "product_name": "5% Niacinamide Moisture Sabi Beet Serum", "category_code": "KO"},
    )
    assert r_v.status_code == 200
    assert r_v.json()["verification_status"] == "VERIFIED"
    ver_id = r_v.json()["verification_id"]

    # 2. Expired record -> VERIFIED_BUT_EXPIRED
    r_exp = client.post(
        "/api/v1/bpom/verify",
        headers=hdr_user,
        json={"registration_number": "NA18150100999", "category_code": "KO"},
    )
    assert r_exp.json()["verification_status"] == "VERIFIED_BUT_EXPIRED"

    # 3. Exact NIE with completely mismatched product name -> MANUAL_REVIEW_REQUIRED
    r_mis = client.post(
        "/api/v1/bpom/verify",
        headers=hdr_user,
        json={"registration_number": "NA18200107871", "product_name": "Totally Unrelated Sunblock Gel", "category_code": "KO"},
    )
    assert r_mis.json()["verification_status"] == "MANUAL_REVIEW_REQUIRED"

    # 4. Partial name search -> POSSIBLE_MATCH (never auto-VERIFIED), then confirm-identity -> VERIFIED
    r_pos = client.post(
        "/api/v1/bpom/verify",
        headers=hdr_user,
        json={"product_name": "Niacinamide", "category_code": "KO"},
    )
    assert r_pos.json()["verification_status"] == "POSSIBLE_MATCH"
    pos_id = r_pos.json()["verification_id"]

    r_conf = client.post(
        f"/api/v1/bpom/verification/{pos_id}/confirm-identity",
        headers=hdr_user,
        json={"registration_number": "NA18200107871"},
    )
    assert r_conf.status_code == 200
    assert r_conf.json()["verification_status"] == "VERIFIED"

    # 5. Category separation: KO search must not return OB record; absent NIE -> NOT_FOUND
    r_nf = client.post(
        "/api/v1/bpom/verify",
        headers=hdr_user,
        json={"registration_number": "DBL999999999999", "category_code": "KO"},
    )
    assert r_nf.json()["verification_status"] == "NOT_FOUND"

    # 6. IDOR: hdr_other cannot view or retry hdr_user's verification
    assert client.get(f"/api/v1/bpom/verification/{ver_id}", headers=hdr_other).status_code == 403
    assert client.post(f"/api/v1/bpom/verification/{ver_id}/retry", headers=hdr_other).status_code == 403

    # 7. Stale snapshot -> SOURCE_DATA_STALE
    with db_session_factory() as db:
        snap = db.query(BpomSourceSnapshot).filter(BpomSourceSnapshot.registration_number == "NA18200107871").first()
        snap.source_updated_at = datetime.now(timezone.utc) - timedelta(days=90)
        db.commit()
        audits = db.query(BpomVerificationAudit).filter(BpomVerificationAudit.verification_id == pos_id).all()
        assert len(audits) >= 2

    r_stale = client.post(
        "/api/v1/bpom/verify",
        headers=hdr_user,
        json={"registration_number": "NA18200107871", "category_code": "KO"},
    )
    assert r_stale.json()["verification_status"] == "SOURCE_DATA_STALE"

    # 8. Security: OfficialSatuDataProvider rejects non-pom.go.id URLs
    assert OfficialSatuDataProvider._is_allowed_official_url("https://satudata.pom.go.id/api/v1") is True
    assert OfficialSatuDataProvider._is_allowed_official_url("http://satudata.pom.go.id/api/v1") is False
    assert OfficialSatuDataProvider._is_allowed_official_url("https://evil-bpom-proxy.example.com") is False


def test_satudata_master_produk_csv_json_importer_and_verification(client, db_session_factory):
    hdr_user = login_email(client, "bpom_satudata_user@example.com")
    hdr_admin = {
        "Authorization": f"Bearer {client.post('/api/v1/auth/login', json={'email': 'admin@skinwise.ai', 'password': 'SkinWiseAdmin!2026'}).json()['access_token']}"
    }

    csv_content = (
        "nama_produk,nie,tanggal_terbit,masa_berlaku,nama_komoditi,bentuk_sediaan,kemasan,pendaftar,negara_pendaftar,khasiat_produk,status_produk,nama_aplikasi\n"
        "Hydra Calm Serum,NA18240100123,2024-02-01,2027-02-01,Kosmetika,Cairan,Botol 30 ml,PT SkinWise Nusantara,Indonesia,Melembabkan kulit,Berlaku,Notifkos\n"
        "Incomplete Product Without Status,NA18240100999,2024-02-01,2027-02-01,Kosmetika,Krim,Tube,PT Test,Indonesia,,\n"
        "Sample Obat Non Kosmetik,DBL24000111222,2024-01-01,2027-01-01,Obat,Tablet,Strip,PT Pharma,Indonesia,Analgesik,Berlaku,e-Registration\n"
    )

    # Non-official source URL must be rejected
    r_bad_src = client.post(
        "/api/v1/admin/bpom/import-satudata",
        headers=hdr_admin,
        json={
            "source_url": "https://unofficial-bpom.example.com/master.csv",
            "file_format": "csv",
            "content": csv_content,
        },
    )
    assert r_bad_src.status_code == 400

    # Official satudata.pom.go.id CSV import succeeds, skips incomplete & non-cosmetic rows
    r_imp = client.post(
        "/api/v1/admin/bpom/import-satudata",
        headers=hdr_admin,
        json={
            "source_url": "https://satudata.pom.go.id/dataset/app-master-produk",
            "file_format": "csv",
            "content": csv_content,
            "dataset_version": "satudata-2026-12",
            "cosmetics_only": True,
        },
    )
    assert r_imp.status_code == 200
    body = r_imp.json()
    assert body["status"] == "completed"
    assert body["source_url"] == "https://satudata.pom.go.id/dataset/app-master-produk"
    assert body["import_stats"]["total_rows"] == 3
    assert body["import_stats"]["accepted_records"] == 1
    assert body["import_stats"]["skipped_incomplete"] == 1
    assert body["import_stats"]["skipped_non_cosmetic"] == 1

    with db_session_factory() as db:
        snap = db.query(BpomSourceSnapshot).filter(BpomSourceSnapshot.registration_number == "NA18240100123").first()
        assert snap is not None
        assert "https://satudata.pom.go.id/dataset/app-master-produk" in snap.official_source
        assert snap.applicant_name == "PT SkinWise Nusantara"
        assert snap.expiration_date == date(2027, 2, 1)

    # Matching NIE + product name -> VERIFIED
    r_ok = client.post(
        "/api/v1/bpom/verify",
        headers=hdr_user,
        json={
            "registration_number": "NA18240100123",
            "product_name": "Hydra Calm Serum",
            "category_code": "KO",
        },
    )
    assert r_ok.status_code == 200
    assert r_ok.json()["verification_status"] == "VERIFIED"

    # Matching NIE + wrong product name -> MANUAL_REVIEW_REQUIRED (never falsely verified)
    r_mis = client.post(
        "/api/v1/bpom/verify",
        headers=hdr_user,
        json={
            "registration_number": "NA18240100123",
            "product_name": "Completely Different Cream",
            "category_code": "KO",
        },
    )
    assert r_mis.status_code == 200
    assert r_mis.json()["verification_status"] == "MANUAL_REVIEW_REQUIRED"

    # JSON import with official 'data' wrapper works cleanly
    r_json = client.post(
        "/api/v1/admin/bpom/import-satudata",
        headers=hdr_admin,
        json={
            "source_url": "https://satudata.pom.go.id/api/master-produk",
            "file_format": "json",
            "content": '{"data":[{"nama_produk":"Barrier Gel","nie":"NA18240100555","tanggal_terbit":"2024-03-01","masa_berlaku":"2027-03-01","nama_komoditi":"Kosmetika","pendaftar":"PT Demo","status_produk":"Berlaku"}]}',
        },
    )
    assert r_json.status_code == 200
    assert r_json.json()["import_stats"]["accepted_records"] == 1

    # Re-importing the exact same dataset is idempotent (updates 1, inserts 0, no duplicates)
    r_json_repeat = client.post(
        "/api/v1/admin/bpom/import-satudata",
        headers=hdr_admin,
        json={
            "source_url": "https://satudata.pom.go.id/api/master-produk",
            "file_format": "json",
            "content": '{"data":[{"nama_produk":"Barrier Gel","nie":"NA18240100555","tanggal_terbit":"2024-03-01","masa_berlaku":"2027-03-01","nama_komoditi":"Kosmetika","pendaftar":"PT Demo","status_produk":"Berlaku"}]}',
        },
    )
    assert r_json_repeat.status_code == 200
    assert r_json_repeat.json()["records_inserted"] == 0
    assert r_json_repeat.json()["records_updated"] == 1

    # Audit status_produk variants: Berlaku (dengan Mencabut Produk), Tidak Berlaku, and unrecognized status
    r_statuses = client.post(
        "/api/v1/admin/bpom/import-satudata",
        headers=hdr_admin,
        json={
            "source_url": "https://satudata.pom.go.id/api/master-produk",
            "file_format": "json",
            "content": (
                '{"data":['
                '{"nama_produk":"Revoked Serum","nie":"NA18240100701","nama_komoditi":"Kosmetika","masa_berlaku":"2027-12-31","status_produk":"Berlaku (dengan Mencabut Produk)"},'
                '{"nama_produk":"Inactive Toner","nie":"NA18240100702","nama_komoditi":"Kosmetika","masa_berlaku":"2027-12-31","status_produk":"Tidak Berlaku"},'
                '{"nama_produk":"Mystery Cream","nie":"NA18240100703","nama_komoditi":"Kosmetika","masa_berlaku":"2027-12-31","status_produk":"Status Lain Tidak Dikenal"}'
                ']}'
            ),
        },
    )
    assert r_statuses.status_code == 200
    assert r_statuses.json()["import_stats"]["accepted_records"] == 3

    st_revoked = client.post("/api/v1/bpom/verify", headers=hdr_user, json={"registration_number": "NA18240100701", "product_name": "Revoked Serum", "category_code": "KO"}).json()
    assert st_revoked["verification_status"] == "VERIFIED_BUT_EXPIRED"

    st_inactive = client.post("/api/v1/bpom/verify", headers=hdr_user, json={"registration_number": "NA18240100702", "product_name": "Inactive Toner", "category_code": "KO"}).json()
    assert st_inactive["verification_status"] == "VERIFIED_BUT_EXPIRED"

    st_unknown = client.post("/api/v1/bpom/verify", headers=hdr_user, json={"registration_number": "NA18240100703", "product_name": "Mystery Cream", "category_code": "KO"}).json()
    assert st_unknown["verification_status"] == "MANUAL_REVIEW_REQUIRED"

