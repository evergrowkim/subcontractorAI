from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "SubcontractAI"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    # Database (async PostgreSQL via asyncpg)
    DATABASE_URL: str = "postgresql+asyncpg://subcontract:subcontract@localhost:5433/subcontract"

    # DoazRag Integration
    RAG_ENGINE_URL: str = "http://localhost:8000"
    RAG_SERVICE_EMAIL: str = ""
    RAG_SERVICE_PASSWORD: str = ""

    # Anthropic AI
    ANTHROPIC_API_KEY: str = ""

    # JWT Auth
    JWT_SECRET: str = "change-me-to-random-64-char-string"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_HOURS: int = 24

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache()
def get_settings() -> Settings:
    return Settings()
