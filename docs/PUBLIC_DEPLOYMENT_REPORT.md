# Public Website Deployment Report — SkinWise AI

## 1. Status Saat Ini: **CONFIGURED & VERIFIED — MENUNGGU LOGIN AKUN HOSTING**
- Seluruh konfigurasi deployment production telah disiapkan dan diverifikasi secara lokal.
- **Belum ada URL publik yang aktif** karena CLI/akun hosting (`vercel`, `railway`, `render`, `flyctl`, `gh`, `docker`) belum terpasang/terautentikasi di mesin ini. Sesuai aturan proyek, proses berhenti pada tahap ini untuk meminta Anda melakukan login akun hosting & menghubungkan repository GitHub.

---

## 2. Arsitektur Hosting yang Dipilih (Sederhana & Terjangkau)
1. **Frontend (`frontend-web/`)**: **Vercel** (Free Hobby Plan — HTTPS otomatis, CDN global, dukungan SPA React Router via `frontend-web/vercel.json`).
2. **Backend (`backend_api/`) + Database**: **Render** (`render.yaml` Blueprint — 1 Docker Web Service untuk FastAPI + 1 Managed PostgreSQL database; tanpa SQLite di production).

---

## 3. Perbaikan & File Konfigurasi Production yang Disiapkan
1. **`backend_api/requirements.txt`**: Menambahkan `opencv-python-headless`, `numpy`, dan `pillow` yang dibutuhkan Phase 3 OCR & Phase 9 Facial Skin Analysis (sebelumnya belum tercantum di `requirements.txt`).
2. **`backend_api/Dockerfile`**: Menambahkan `libglib2.0-0` & `libgl1` untuk OpenCV, menjalankan `alembic upgrade head` otomatis saat start, dan memakai `--port ${PORT:-8000}`.
3. **`backend_api/app/core/config.py`**: Menambahkan normalisasi `DATABASE_URL` (`postgres://` / `postgresql://` -> `postgresql+psycopg://`) agar kompatibel dengan SQLAlchemy 2.0 + `psycopg` v3 di Render/Supabase.
4. **`render.yaml`**: Blueprint Render untuk `skinwise-ai-api` (health check `/api/v1/health`) dan PostgreSQL `skinwise-ai-db`.
5. **`frontend-web/vercel.json`**: Rewrite `/(.*) -> /index.html` untuk React Router SPA.
6. **`.gitignore`**: Menambahkan `.venv/`, `*.db`, `private_storage/`, `node_modules/`, dan `frontend-web/dist/`.

---

## 4. Environment Variables yang Diperlukan di Production

### Backend (Render Web Service)
- `APP_ENV=production`
- `AUTH_PROVIDER=local`
- `DATABASE_URL` *(otomatis dari `skinwise-ai-db` PostgreSQL di Render)*
- `SECRET_KEY` *(auto-generated `>= 32` karakter acak oleh Render)*
- `FRONTEND_ORIGIN=https://<nama-app-vercel-anda>.vercel.app`
- `PRIVATE_STORAGE_DIR=/tmp/skinwise_private_storage`
- `OPENAI_API_KEY` *(opsional, isi hanya jika ingin mengaktifkan live AI Vision & Assistant LLM; jika kosong, status tetap `unavailable` secara jujur)*

### Frontend (Vercel Project)
- `VITE_API_BASE_URL=https://<nama-service-render-anda>.onrender.com/api/v1`

---

## 5. Langkah Deployment (Setelah Login Akun Hosting)
1. **Push kode ke GitHub** (`jjhe141022222/SkinWise_AI`) — pastikan `.env` dan `*.db` tidak ikut ter-commit.
2. **Deploy Backend + PostgreSQL di Render**:
   - Login ke https://dashboard.render.com -> **New +** -> **Blueprint** -> pilih repo `SkinWise_AI` (`render.yaml` terdeteksi otomatis).
   - Catat URL backend (mis. `https://skinwise-ai-api.onrender.com`) dan verifikasi `GET /api/v1/health`.
3. **Deploy Frontend di Vercel**:
   - Login ke https://vercel.com -> **Add New Project** -> pilih repo `SkinWise_AI`, set **Root Directory** = `frontend-web`, Framework = `Vite`.
   - Set Environment Variable `VITE_API_BASE_URL=https://<url-render>/api/v1`, lalu klik **Deploy**.
4. **Update `FRONTEND_ORIGIN` di Render** dengan URL Vercel final (mis. `https://skinwise-ai.vercel.app`) agar CORS mengizinkan request dari browser HP & laptop.

---

## 6. Hasil Verifikasi Lokal Sebelum Deployment
- **Backend Pytest** (`/Users/jhessen/AI/backend_api/.venv/bin/python -m pytest -v`): **`38 passed, 2 warnings in 19.18s`**
- **DB URL Normalization Check (`postgres://` -> `postgresql+psycopg://`)**: **PASS**
- **Frontend ESLint (`npm run lint`)**: **PASS** (`0` errors, `0` warnings)
- **Frontend Production Build (`npm run build`)**: **PASS** (`1668 modules transformed`, `✓ built in 1.61s`)
- **Frontend Vitest (`npm test`)**: **PASS** (`7 passed (7)` in `346ms`)
