from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "MediShare Secure"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Environment
    ENVIRONMENT: str = "development"
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["*"]
    
    # Database
    DATABASE_URI: str = "sqlite:///./sql_app.db"
    
    # Security
    SECRET_KEY: str = "CHANGEME_IN_PRODUCTION"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8
    
    # Differential Privacy defaults
    DP_DEFAULT_EPSILON: float = 1.0
    DP_ENABLED: bool = True

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
