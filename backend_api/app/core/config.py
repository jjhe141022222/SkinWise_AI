import os
from functools import lru_cache
from typing import List
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_ENV: str = Field(default="development")
    APP_NAME: str = Field(default="SkinWise AI API")
    API_V1_PREFIX: str = Field(default="/api/v1")

    DATABASE_URL: str = Field(default="sqlite:///./dev_skinwise.db")

    AUTH_PROVIDER: str = Field(default="local")
    SECRET_KEY: str = Field(default="dev-only-insecure-secret-change-in-production-32chars")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=15, ge=1, le=120)
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(default=7, ge=1, le=90)

    SUPABASE_URL: str = Field(default="")
    SUPABASE_ANON_KEY: str = Field(default="")
    SUPABASE_JWT_SECRET: str = Field(default="")

    FRONTEND_ORIGIN: str = Field(default="http://localhost:5173,http://localhost:3000")
    TRUSTED_PROXIES: str = Field(default="")
    RATE_LIMIT_PER_MINUTE: int = Field(default=120, ge=1)
    AUTH_RATE_LIMIT_PER_MINUTE: int = Field(default=30, ge=1)
    MAX_REQUEST_BYTES: int = Field(default=10 * 1024 * 1024, ge=1024)
    MAX_IMAGE_DIMENSION: int = Field(default=4096, ge=256)
    MAX_IMAGE_PIXELS: int = Field(default=16_000_000, ge=65536)
    PRIVATE_STORAGE_DIR: str = Field(default="./private_storage")

    GEMINI_API_KEY: str = Field(default="")
    GEMINI_MODEL: str = Field(default="gemini-2.5-flash")
    OPENAI_API_KEY: str = Field(default="")
    OPENAI_MODEL: str = Field(default="gpt-4o-mini")
    GOOGLE_CLOUD_VISION_API_KEY: str = Field(default="")

    BPOM_SATUDATA_API_URL: str = Field(default="")
    BPOM_SATUDATA_API_KEY: str = Field(default="")
    BPOM_DATASET_MAX_AGE_DAYS: int = Field(default=30, ge=1, le=365)

    @field_validator("DATABASE_URL")
    @classmethod
    def normalize_database_url(cls, v: str) -> str:
        url = (v or "").strip()
        if url.startswith("postgres://"):
            return "postgresql+psycopg://" + url[len("postgres://"):]
        if url.startswith("postgresql://"):
            return "postgresql+psycopg://" + url[len("postgresql://"):]
        return url

    @field_validator("SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, v: str, info) -> str:
        env = (info.data.get("APP_ENV") or "development").lower()
        if env == "production" and (len(v) < 32 or "dev-only" in v):
            raise ValueError("SECRET_KEY must be >= 32 chars and non-default in production.")
        return v

    @property
    def is_production(self) -> bool:
        return self.APP_ENV.lower() == "production"

    @property
    def trusted_proxies(self) -> List[str]:
        return [p.strip() for p in self.TRUSTED_PROXIES.split(",") if p.strip()]

    @property
    def cors_origins(self) -> List[str]:
        origins = [o.strip() for o in self.FRONTEND_ORIGIN.split(",") if o.strip()]
        if self.is_production:
            origins = [o for o in origins if o != "*"]
        return origins

    def ensure_storage_dir(self) -> None:
        os.makedirs(self.PRIVATE_STORAGE_DIR, exist_ok=True)


@lru_cache
def get_settings() -> Settings:
    s = Settings()
    s.ensure_storage_dir()
    return s
