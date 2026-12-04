from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')
    database_url: str
    jwt_secret: str = Field(min_length=32)
    jwt_minutes: int = Field(default=60, ge=5, le=1440)
    cors_origins: list[str] = ['http://localhost:5173']
    openai_enabled: bool = False
    openai_api_key: str = ''
    openai_model: str = ''


@lru_cache
def settings() -> Settings:
    return Settings()
