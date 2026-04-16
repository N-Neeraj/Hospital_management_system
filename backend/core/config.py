import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Hospital Appointment Management System"
    SECRET_KEY: str = os.environ.get("SECRET_KEY", "supersecretkey")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Using SQLite as fallback if PostgreSQL is not provided
    DATABASE_URL: str = os.environ.get("DATABASE_URL", "postgresql://postgres:Neeraj%402003@localhost:5432/new2_app")

    TWILIO_ACCOUNT_SID: str = os.environ.get("TWILIO_ACCOUNT_SID", "")
    TWILIO_AUTH_TOKEN: str = os.environ.get("TWILIO_AUTH_TOKEN", "")
    TWILIO_WHATSAPP_NUMBER: str = os.environ.get("TWILIO_WHATSAPP_NUMBER", "")

    ADMIN_WHATSAPP_NUMBER: str = os.environ.get("ADMIN_WHATSAPP_NUMBER", "")

settings = Settings()
