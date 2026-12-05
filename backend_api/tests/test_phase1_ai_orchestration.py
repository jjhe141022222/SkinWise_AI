import httpx
import pytest

from app.core.config import Settings
from app.services.ai.orchestrator import AIOrchestrator
from app.services.ai.schemas import AIChatRequest


def _register_and_login(client, email: str, password: str = "StrongPass123!") -> dict:
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": password, "full_name": "Test User"},
    )
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_orchestrator_unconfigured_fallback_and_no_secret_leak():
    settings = Settings(OPENAI_API_KEY="", GEMINI_API_KEY="", GOOGLE_CLOUD_VISION_API_KEY="")
    orch = AIOrchestrator(settings=settings)

    status = orch.get_status()
    assert status.overall_status == "fallback_only"
    assert all(not p.configured for p in status.providers)

    res = orch.generate_chat_reply(
        AIChatRequest(user_id="u-1", message="What does Niacinamide do?")
    )
    assert res.provider_status == "unavailable"
    assert res.provider_name == "unconfigured"
    assert res.fallback_used is True
    assert res.error_code == "provider_unconfigured"

    after = orch.get_status()
    assert after.usage_summary.total_requests == 1
    assert after.usage_summary.fallback_requests == 1
    assert after.usage_summary.connected_requests == 0


def test_orchestrator_timeout_retry_and_fallback(monkeypatch):
    settings = Settings(OPENAI_API_KEY="sk-test-fake-key", GEMINI_API_KEY="")
    orch = AIOrchestrator(settings=settings, timeout_seconds=1.0, max_retries=1)

    calls = {"count": 0}

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def post(self, *args, **kwargs):
            calls["count"] += 1
            raise httpx.TimeoutException("timed out")

    monkeypatch.setattr(httpx, "Client", FakeClient)

    res = orch.generate_chat_reply(AIChatRequest(user_id="u-1", message="Explain Niacinamide"))
    assert calls["count"] == 2  # initial + 1 retry
    assert res.provider_status == "unavailable"
    assert res.fallback_used is True
    assert res.error_code == "provider_timeout"
    assert orch.get_status().usage_summary.error_count == 1


def test_orchestrator_malformed_response_fallback(monkeypatch):
    settings = Settings(OPENAI_API_KEY="sk-test-fake-key", GEMINI_API_KEY="")
    orch = AIOrchestrator(settings=settings, max_retries=0)

    class FakeResp:
        def raise_for_status(self):
            return None

        def json(self):
            return {"choices": []}  # Missing message content

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def post(self, *args, **kwargs):
            return FakeResp()

    monkeypatch.setattr(httpx, "Client", FakeClient)

    res = orch.generate_chat_reply(AIChatRequest(user_id="u-1", message="Explain Glycerin"))
    assert res.provider_status == "unavailable"
    assert res.fallback_used is True
    assert res.error_code == "malformed_provider_response"


def test_orchestrator_connected_success(monkeypatch):
    settings = Settings(OPENAI_API_KEY="sk-test-fake-key", GEMINI_API_KEY="")
    orch = AIOrchestrator(settings=settings)

    class FakeResp:
        def raise_for_status(self):
            return None

        def json(self):
            return {"choices": [{"message": {"content": "Niacinamide supports barrier lipids."}}]}

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def post(self, *args, **kwargs):
            return FakeResp()

    monkeypatch.setattr(httpx, "Client", FakeClient)

    res = orch.generate_chat_reply(AIChatRequest(user_id="u-1", message="Explain Niacinamide"))
    assert res.provider_status == "connected"
    assert res.provider_name == "openai"
    assert res.fallback_used is False
    assert "Niacinamide" in res.reply
    assert orch.get_status().usage_summary.connected_requests == 1


def test_ai_status_requires_auth_and_assistant_isolates_user_context(client):
    assert client.get("/api/v1/ai/status").status_code == 401

    hdr_a = _register_and_login(client, "ai_user_a@example.com")
    hdr_b = _register_and_login(client, "ai_user_b@example.com")

    st = client.get("/api/v1/ai/status", headers=hdr_a)
    assert st.status_code == 200
    body = st.json()
    assert body["overall_status"] in {"ready", "fallback_only"}
    assert "sk-" not in str(body)

    # Create a routine only for User A
    r_routine = client.post(
        "/api/v1/routines",
        headers=hdr_a,
        json={"name": "User A AM", "is_active": True, "steps": []},
    )
    assert r_routine.status_code in (200, 201)

    chat_a = client.post(
        "/api/v1/assistant/chat",
        headers=hdr_a,
        json={"message": "Tell me about Niacinamide"},
    )
    assert chat_a.status_code == 200
    assert chat_a.json()["context_attached"]["active_routines_count"] >= 1

    chat_b = client.post(
        "/api/v1/assistant/chat",
        headers=hdr_b,
        json={"message": "Tell me about Niacinamide"},
    )
    assert chat_b.status_code == 200
    assert chat_b.json()["context_attached"]["active_routines_count"] == 0
