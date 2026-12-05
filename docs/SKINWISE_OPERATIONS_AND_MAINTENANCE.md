# SkinWise AI — Operations & Maintenance Plan (Phase F)

**Date:** 2026-12-05

---

## 1. Health Checks & Startup / Shutdown
- **Liveness / DB Readiness:** `GET /api/v1/health` executes `SELECT 1` and returns `status` (`ok` / `degraded`), `database` (`connected` / `error`), `environment`, and `auth_provider`.
- **Startup Lifecycle:** [`main.py`](file:///Users/jhessen/AI/backend_api/app/main.py#L21-L27) runs `Base.metadata.create_all` and idempotent `seed_initial_data`; [`Dockerfile`](file:///Users/jhessen/AI/backend_api/Dockerfile#L24) runs `alembic upgrade head` before `uvicorn`.

## 2. Logging, Monitoring & Rate-Limit Observability
- **Structured / Redacted Logging:** [`logging.py`](file:///Users/jhessen/AI/backend_api/app/core/logging.py) attaches `SensitiveDataFilter` to `skinwise_api` to redact `Bearer` tokens, `?key=` parameters, passwords, and tokens.
- **AI Telemetry:** `GET /api/v1/ai/status` (authenticated) exposes `AIOrchestrator` provider readiness, `total_requests`, `connected_requests`, `fallback_requests`, `error_count`, and `avg_latency_ms`.
- **Recommended Production Additions:** Ship stdout JSON logs to a log aggregator (e.g., Datadog / Better Stack / Cloud Logging), alert on 5xx spikes, `429` auth rate-limit surges, and disk usage of `PRIVATE_STORAGE_DIR`.

## 3. Backup, Restore & Storage Maintenance
- **PostgreSQL Backups:** Automated daily snapshots + 7–30 day retention; test restore into staging monthly.
- **Private Image Storage:** Monitor disk utilization of `PRIVATE_STORAGE_DIR`; ensure periodic orphan-file audit against deleted DB records and confirm `DELETE /api/v1/users/me` file cleanup succeeds.
- **AI Cost Controls:** Set monthly spend caps and billing alerts on OpenAI / Gemini / Google Cloud Vision dashboards (`max_tokens=450` is already enforced in `_call_openai`).
- **Dependency Updates:** Run `npm audit --omit=dev` and `pip-audit` on CI weekly and apply security patches via PR + regression suite before redeploy.
