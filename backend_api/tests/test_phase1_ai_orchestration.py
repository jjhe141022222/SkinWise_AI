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
    assert "diagnostics" in body
    assert isinstance(body["diagnostics"]["gemini_api_key_configured"], bool)
    assert "gemini_api_key_length" not in body["diagnostics"]
    assert body["diagnostics"]["gemini_model"]
    assert body["diagnostics"]["provider_status"] in {"configured", "unconfigured"}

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

    # Privacy flag: include_skin_profile=False omits User A's personal routine/profile context
    chat_priv = client.post(
        "/api/v1/assistant/chat",
        headers=hdr_a,
        json={"message": "What is the capital of Japan?", "include_skin_profile": False, "language": "id"},
    )
    assert chat_priv.status_code == 200
    assert chat_priv.json()["context_attached"]["active_routines_count"] == 0
    assert chat_priv.json()["context_attached"]["skin_profile"] is None

    # Invalid empty message must be rejected with 422
    bad_req = client.post("/api/v1/assistant/chat", headers=hdr_a, json={"message": ""})
    assert bad_req.status_code == 422


def test_orchestrator_multiturn_history_and_gemini_fallback(monkeypatch):
    from app.services.ai.schemas import AIChatMessage

    settings = Settings(OPENAI_API_KEY="", GEMINI_API_KEY="gm-test-fake-key", GEMINI_MODEL="gemini-2.5-flash")
    orch = AIOrchestrator(settings=settings, max_retries=0)
    captured_payloads = []

    class FakeResp:
        def raise_for_status(self):
            return None

        def json(self):
            return {"candidates": [{"content": {"parts": [{"text": "Tentu! Ini ringkasan lanjutan."}]}}]}

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def post(self, url, **kwargs):
            captured_payloads.append({"url": url, "json": kwargs.get("json")})
            return FakeResp()

    monkeypatch.setattr(httpx, "Client", FakeClient)

    res = orch.generate_chat_reply(
        AIChatRequest(
            user_id="u-2",
            message="Ringkas poin kedua saja",
            language="id",
            history=[
                AIChatMessage(role="user", content="Jelaskan 3 tips belajar efektif"),
                AIChatMessage(role="assistant", content="1. Pomodoro 2. Active recall 3. Tidur cukup"),
            ],
        )
    )
    assert res.provider_status == "connected"
    assert res.provider_name == "gemini"
    assert len(captured_payloads) == 1
    contents = captured_payloads[0]["json"]["contents"]
    assert len(contents) == 3  # 2 history turns + 1 current user turn
    assert contents[1]["role"] == "model"
    assert "systemInstruction" in captured_payloads[0]["json"]


def test_openai_quota_fallback_to_gemini_and_general_scenarios(monkeypatch):
    from app.services.ai.schemas import AIChatMessage

    settings = Settings(
        OPENAI_API_KEY="sk-test-fake-key",
        GEMINI_API_KEY="gm-test-fake-key",
        OPENAI_MODEL="gpt-4o-mini",
        GEMINI_MODEL="gemini-2.5-flash",
    )
    orch = AIOrchestrator(settings=settings, max_retries=0)
    calls = []

    class FakeResp:
        def __init__(self, status_code: int, payload: dict):
            self.status_code = status_code
            self._payload = payload

        def raise_for_status(self):
            if self.status_code >= 400:
                req = httpx.Request("POST", "https://api.openai.com/v1/chat/completions")
                resp = httpx.Response(self.status_code, request=req)
                raise httpx.HTTPStatusError("HTTP error", request=req, response=resp)

        def json(self):
            return self._payload

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def post(self, url, **kwargs):
            calls.append({"url": url, "json": kwargs.get("json")})
            if "openai.com" in url:
                return FakeResp(429, {})  # Quota exceeded on primary provider
            return FakeResp(200, {"candidates": [{"content": {"parts": [{"text": "Jawaban umum dari Gemini."}]}}]})

    monkeypatch.setattr(httpx, "Client", FakeClient)

    general_prompts = [
        "Jelaskan bagaimana artificial intelligence bekerja.",
        "Apa perbedaan DNA dan RNA?",
        "Apa fungsi API?",
        "Apa fungsi niacinamide?",
        "Bagaimana jika digabungkan dengan retinol?",
        "Bantu saya membuat ide bisnis.",
    ]
    for prompt in general_prompts:
        res = orch.generate_chat_reply(
            AIChatRequest(
                user_id="u-gen",
                message=prompt,
                language="id",
                history=[AIChatMessage(role="user", content="Apa fungsi niacinamide?")] if "retinol" in prompt else [],
                context_summary={"skin_profile": None, "active_routines_count": 0},
            )
        )
        assert res.provider_status == "connected"
        assert res.provider_name == "gemini"
        assert res.model == "gemini-2.5-flash"

    # Verify fallback sequence occurred (OpenAI 429 -> Gemini 200) and system prompt allows general topics
    assert any("openai.com" in c["url"] for c in calls)
    gemini_calls = [c for c in calls if "generativelanguage.googleapis.com" in c["url"]]
    assert len(gemini_calls) == len(general_prompts)
    sys_text = gemini_calls[0]["json"]["systemInstruction"]["parts"][0]["text"]
    assert "without forcing skincare into unrelated topics" in sys_text
    assert "'skin_profile': None" in sys_text


def test_orchestrator_detects_gemini_from_env_even_if_settings_cached(monkeypatch):
    from app.core.config import get_settings

    # Simulate get_settings() cached before GEMINI_API_KEY was present in os.environ
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    get_settings.cache_clear()
    cached = get_settings()
    assert cached.GEMINI_API_KEY == ""

    # Now set GEMINI_API_KEY in environment without clearing get_settings cache
    monkeypatch.setenv("GEMINI_API_KEY", "gm-runtime-env-test-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.5-flash")

    orch = AIOrchestrator(max_retries=0)
    status = orch.get_status()
    assert status.overall_status == "ready"
    gemini_provider = next(p for p in status.providers if p.name == "gemini")
    assert gemini_provider.configured is True
    assert gemini_provider.status == "configured"
    assert gemini_provider.model == "gemini-2.5-flash"
    assert status.diagnostics is not None
    assert status.diagnostics.gemini_api_key_configured is True
    assert not hasattr(status.diagnostics, "gemini_api_key_length")
    assert status.diagnostics.gemini_model == "gemini-2.5-flash"
    assert status.diagnostics.provider_status == "configured"
    assert "gm-runtime-env-test-key" not in status.model_dump_json()

    class FakeResp:
        def raise_for_status(self):
            return None

        def json(self):
            return {"candidates": [{"content": {"parts": [{"text": "Gemini ready from env."}]}}]}

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def post(self, url, **kwargs):
            return FakeResp()

    monkeypatch.setattr(httpx, "Client", FakeClient)
    res = orch.generate_chat_reply(AIChatRequest(user_id="u-env", message="Halo", language="id"))
    assert res.provider_status == "connected"
    assert res.provider_name == "gemini"
    assert res.model == "gemini-2.5-flash"

    get_settings.cache_clear()
