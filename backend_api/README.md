# SkinWise AI — Phase 2 FastAPI Backend

Independent FastAPI + SQLAlchemy 2.0 + Alembic backend inside `backend_api/`.

## Local Development

```bash
cd /Users/jhessen/AI/backend_api
source .venv/bin/activate
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

- OpenAPI Docs: `http://localhost:8000/api/v1/docs`
- Health Check: `http://localhost:8000/api/v1/health`

## Docker Compose (PostgreSQL 16 + FastAPI)

```bash
cd /Users/jhessen/AI/backend_api
docker compose up --build
```

## Run Tests

```bash
cd /Users/jhessen/AI/backend_api
.venv/bin/pytest -v
```
