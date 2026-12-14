
import os
from datetime import timedelta
from dotenv import load_dotenv

basedir = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(basedir, ".env"))


def get_database_url():
    database_url = os.environ.get("DATABASE_URL")

    if not database_url:
        return f"sqlite:///{os.path.join(basedir, 'mailsentra.db')}"

    # Normalize Render PostgreSQL URLs
    if database_url.startswith("postgres://"):
        database_url = database_url.replace(
            "postgres://", "postgresql://", 1
        )

    return database_url


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY")

    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        hours=int(os.environ.get("JWT_EXPIRATION_HOURS", 24))
    )

    SQLALCHEMY_DATABASE_URI = get_database_url()
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    ENCRYPTION_KEY = os.environ.get("ENCRYPTION_KEY")

    # Google OAuth
    GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
    GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "")
    GOOGLE_REDIRECT_URI = os.environ.get(
        "GOOGLE_REDIRECT_URI",
        "http://localhost:5173/gmail/callback"
    )

    GOOGLE_SCOPES = [
        "https://www.googleapis.com/auth/gmail.readonly"
    ]

    # Google Pub/Sub
    PUBSUB_TOPIC = os.environ.get("PUBSUB_TOPIC", "")
    PUBSUB_VERIFICATION_TOKEN = os.environ.get(
        "PUBSUB_VERIFICATION_TOKEN", "dev-pubsub-token"
    )

    # Gmail polling
    GMAIL_POLLING_INTERVAL = int(
        os.environ.get("GMAIL_POLLING_INTERVAL", 60)
    )

    ENABLE_BACKGROUND_POLLING = (
        os.environ.get("ENABLE_BACKGROUND_POLLING", "false").lower()
        == "true"
    )

    # CORS
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.environ.get(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]


class DevelopmentConfig(Config):
    DEBUG = True


class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    SQLALCHEMY_ENGINE_OPTIONS = {
        "connect_args": {"check_same_thread": False}
    }
    WTF_CSRF_ENABLED = False
    ENABLE_BACKGROUND_POLLING = False


class ProductionConfig(Config):
    DEBUG = False
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"


config_by_name = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig
}
