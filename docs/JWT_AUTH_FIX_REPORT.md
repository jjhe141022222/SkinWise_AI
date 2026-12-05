# JWT Authentication Audit & Fix Report

## 1. Ringkasan Audit Penerbitan & Validasi Token
- **Penerbitan (`backend_api/app/core/security.py`)**:
  - `create_access_token` menandatangani payload JWT (`sub`, `role`, `type="access"`, `iat`, `exp`, `jti`) menggunakan algoritma `HS256` dan `settings.SECRET_KEY` dari `get_settings()`.
  - `generate_refresh_token` menghasilkan opaque token acak (`secrets.token_urlsafe(48)`), dan hash SHA-256 disimpan di tabel `refresh_tokens`.
- **Konfigurasi (`backend_api/app/core/config.py`)**:
  - `get_settings()` di-cache dengan `@lru_cache`, sehingga proses login (`_issue_tokens`) dan dependency autentikasi (`get_current_user` -> `decode_access_token`) menggunakan `Settings.SECRET_KEY` dan algoritma `HS256` yang sama. Tidak ada file `.env` berbeda di `backend_api/`.

---

## 2. Akar Masalah yang Ditemukan
1. **Manual `Header(default="")` di `dependencies.py` (Bukan `HTTPBearer`)**:
   - `get_current_user` sebelumnya memakai `authorization: str = Header(default="")` dengan `authorization.startswith("Bearer ")` dan `authorization[7:].strip()`.
   - Pada Swagger UI (`/api/v1/docs`), tidak tersedia skema `Authorize (Bearer)` resmi, sehingga pengujian manual rentan salah format (misalnya menyertakan tanda kutip `"` atau awalan `Bearer ` ganda di parameter header), yang langsung masuk ke `jwt.DecodeError` (subclass `jwt.InvalidTokenError`) dan disamarkan menjadi `401 Invalid access token`.
   - Selain itu skema `bearer` huruf kecil ditolak karena `.startswith("Bearer ")` bersifat case-sensitive.
2. **Tidak Ada Toleransi Clock Skew & Logging Diagnostik Aman**:
   - `jwt.decode` sebelumnya tidak memakai parameter `leeway`, sehingga perbedaan jam kecil antara penerbitan dan verifikasi (`ImmatureSignatureError` atau batas `exp`) dapat ditolak tanpa pembedaan pesan.
   - `except jwt.InvalidTokenError:` sebelumnya tidak mencatat nama kelas exception (`type(exc).__name__`), sehingga penyebab asli (mis. `DecodeError` vs `InvalidSignatureError` vs `InvalidTokenError("Invalid token type")`) sulit ditelusuri di log server.

---

## 3. File yang Diubah & Ditambahkan
1. `backend_api/app/core/security.py`:
   - Menambahkan `leeway=10` (10 detik toleransi clock skew) pada `jwt.decode(..., algorithms=["HS256"], leeway=10)` tanpa mengurangi validasi signature, `type="access"`, maupun `exp`.
2. `backend_api/app/core/dependencies.py`:
   - Mengganti parsing header manual menjadi `HTTPBearer(auto_error=False)` dari `fastapi.security` agar Swagger UI memiliki tombol **Authorize** Bearer yang benar serta mendukung skema `Bearer`/`bearer` sesuai RFC 6750.
   - Memvalidasi `user_id` (`isinstance(user_id, str)`).
   - Memisahkan `ExpiredSignatureError`, `ImmatureSignatureError`, dan `InvalidTokenError`, serta mencatat `type(exc).__name__` ke logger tanpa pernah mencatat token, password, atau secret key.
3. `backend_api/tests/test_jwt_auth.py`:
   - Menambahkan pengujian reproduksi dan verifikasi lengkap untuk klaim JWT, penerimaan Bearer token di `/api/v1/auth/me`, penolakan refresh token (opaque & JWT `type="refresh"`), penolakan token kedaluwarsa, penolakan signature tidak valid, dan isolasi lintas pengguna (`403` IDOR).

---

## 4. Hasil Pengujian Aktual
Perintah: `/Users/jhessen/AI/backend_api/.venv/bin/python -m pytest -v`

- **Tes Khusus JWT (`tests/test_jwt_auth.py`)**: **3/3 PASSED**
  - `test_jwt_issuance_claims_and_immediate_verification` — **PASSED**
  - `test_auth_me_accepts_valid_bearer_and_rejects_invalid_tokens` — **PASSED**
  - `test_cross_user_token_cannot_access_other_user_data` — **PASSED**
- **Seluruh Backend Regression Suite (Phase 2–7 + JWT)**: **24 passed, 2 warnings in 17.05s** (exit code `0`).

---

## 5. Catatan Penggunaan di Integration Testing / Swagger UI
- Saat menguji melalui Swagger UI di `http://127.0.0.1:8000/api/v1/docs`, klik tombol **Authorize**, masukkan **hanya** nilai `access_token` (tanpa kata `Bearer` dan tanpa tanda kutip `"`).
- Saat menguji melalui `curl` atau HTTP client, kirim header: `Authorization: Bearer <access_token>` (tanpa tanda kutip di sekitar token).
