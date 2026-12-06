from types import SimpleNamespace
import numpy as np

from app.api.v1.endpoints.auth import _cookie_security_params
from app.core.config import Settings
from app.services.ocr.base import OcrLine, OcrProviderResult
from app.services.ocr.ocr_orchestrator import OcrOrchestrator


def test_cookie_security_params_dev_vs_prod(monkeypatch):
    dev_settings = Settings(APP_ENV="development")
    monkeypatch.setattr("app.api.v1.endpoints.auth.get_settings", lambda: dev_settings)
    http_req = SimpleNamespace(url=SimpleNamespace(scheme="http"), headers={})
    sec_dev, ss_dev = _cookie_security_params(http_req)
    assert sec_dev is False
    assert ss_dev == "lax"

    prod_settings = Settings(
        APP_ENV="production",
        SECRET_KEY="A" * 40,
        FRONTEND_ORIGIN="https://skinwise-ai.vercel.app,*",
    )
    monkeypatch.setattr("app.api.v1.endpoints.auth.get_settings", lambda: prod_settings)
    https_req = SimpleNamespace(url=SimpleNamespace(scheme="https"), headers={})
    sec_prod, ss_prod = _cookie_security_params(https_req)
    assert sec_prod is True
    assert ss_prod == "none"
    assert prod_settings.cors_origins == ["https://skinwise-ai.vercel.app"]


def test_ocr_orchestrator_fallback_to_tesseract_and_informative_error():
    orch = OcrOrchestrator()
    img = np.full((60, 120, 3), 255, dtype=np.uint8)

    # 1. When paddle & easy are unavailable, tesseract fallback is used cleanly
    orch.paddle.recognize = lambda _: OcrProviderResult(engine_name="paddleocr", available=False, raw_text="", error="no paddle")
    orch.easy.recognize = lambda _: OcrProviderResult(engine_name="easyocr", available=False, raw_text="", error="no easy")
    orch.tesseract.recognize = lambda _: OcrProviderResult(
        engine_name="tesseract",
        available=True,
        raw_text="Aqua, Glycerin",
        lines=[OcrLine(text="Aqua, Glycerin", confidence=0.88)],
        overall_confidence=0.88,
    )
    res_ok = orch._recognize_with_fallback(img)
    assert res_ok.available is True
    assert res_ok.engine_name == "tesseract"
    assert res_ok.raw_text == "Aqua, Glycerin"

    # 2. When all engines fail/unavailable, returns informative error (never fake text)
    orch.tesseract.recognize = lambda _: OcrProviderResult(engine_name="tesseract", available=False, raw_text="", error="no binary")
    res_fail = orch._recognize_with_fallback(img)
    assert res_fail.available is False
    assert res_fail.raw_text == ""
    assert "no paddle" in (res_fail.error or "")
    assert "no binary" in (res_fail.error or "")
