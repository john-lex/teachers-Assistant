from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    # PostgreSQL
    database_url: str

    # JWT
    jwt_secret: str = Field(min_length=32)
    jwt_minutes: int = Field(default=60, ge=5, le=1440)

    # CORS
    cors_origins: list[str] = [
        "http://localhost:5173"
    ]

    # OpenAI
    openai_enabled: bool = False
    openai_api_key: str = ""
    openai_model: str = ""


@lru_cache
def settings() -> Settings:
    return Settings()
