import logging
import re


class SensitiveDataFilter(logging.Filter):
    _KV_PATTERN = re.compile(
        r"(password|authorization|api_key|secret|token|refresh_token|reset_token|image_base64)\s*[:=]\s*['\"]?[^'\"\s,}]+",
        re.IGNORECASE,
    )
    _BEARER_PATTERN = re.compile(r"(Bearer\s+)[A-Za-z0-9._-]+", re.IGNORECASE)
    _QUERY_KEY_PATTERN = re.compile(r"([?&]key=)[^&\s]+", re.IGNORECASE)

    def _redact(self, text: str) -> str:
        text = self._KV_PATTERN.sub(r"\1=[REDACTED]", text)
        text = self._BEARER_PATTERN.sub(r"\1[REDACTED]", text)
        text = self._QUERY_KEY_PATTERN.sub(r"\1[REDACTED]", text)
        return text

    def filter(self, record: logging.LogRecord) -> bool:
        try:
            rendered = record.getMessage()
        except Exception:
            rendered = str(record.msg)
        record.msg = self._redact(rendered)
        record.args = ()
        return True


def configure_logging() -> logging.Logger:
    logger = logging.getLogger("skinwise_api")
    if not logger.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(
            logging.Formatter("%(asctime)s | %(levelname)s | %(name)s | %(message)s")
        )
        handler.addFilter(SensitiveDataFilter())
        logger.addHandler(handler)
    logger.setLevel(logging.INFO)
    return logger
