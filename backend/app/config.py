from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # API Keys
    YOUTUBE_API_KEY: str
    GROQ_API_KEY: str
    SERPAPI_KEY: str = ""

    # App Configuration
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    MAX_COMMENTS: int = 500
    MIN_COMMENTS_FOR_ANALYSIS: int = 50
    BATCH_SIZE: int = 8

    # LLM Configuration
    LLM_MODEL: str = "llama-3.3-70b-versatile"
    LLM_TEMPERATURE: float = 0.3
    LLM_MAX_TOKENS: int = 2000

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]

    class Config:
        env_file = ".env"


settings = Settings()
