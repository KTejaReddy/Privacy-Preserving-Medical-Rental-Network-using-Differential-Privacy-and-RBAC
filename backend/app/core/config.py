from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "MediShare Secure API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    DATABASE_URL: str = "sqlite:///./medishare.db"

    JWT_SECRET: str = "medishare-demo-secret-key-do-not-use-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_HOURS: int = 24

    CORS_ORIGINS: List[str] = ["*"]

    PRIVACY_DEFAULT_EPSILON: float = 1.0
    PRIVACY_DEFAULT_DELTA: float = 1e-5
    PRIVACY_SENSITIVITY: float = 1.0

    DEMO_MODE: bool = True

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
