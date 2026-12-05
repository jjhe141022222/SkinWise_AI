import logging
import re


class SensitiveDataFilter(logging.Filter):
    _PATTERN = re.compile(
        r"(password|authorization|api_key|secret|token|image_base64)\s*[:=]\s*['\"]?[^'\"\s,}]+",
        re.IGNORECASE,
    )

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = self._PATTERN.sub(r"\1=[REDACTED]", record.msg)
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
