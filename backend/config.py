import os
from datetime import timedelta
from dotenv import load_dotenv

# Load .env if present
basedir = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(basedir, '.env'))

class Config:
    """Base application configuration."""
    SECRET_KEY = os.environ.get('SECRET_KEY', 'mailsentra-dev-secret-key-38bdf8-2563eb-2026')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'mailsentra-jwt-secret-key-super-secure-token')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=int(os.environ.get('JWT_EXPIRATION_HOURS', 24)))
    
    # Database configuration - SQLite for local dev, PostgreSQL for production
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL', f'sqlite:///{os.path.join(basedir, "mailsentra.db")}'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Credential Encryption Key (Fernet 32-byte urlsafe base64)
    ENCRYPTION_KEY = os.environ.get(
        'ENCRYPTION_KEY', 'x_3sY-1PqI9p0eS3d8R-t6w7y8U9i0O1p2A3s4D5f6g='
    )
    
    # Google OAuth 2.0 Configuration
    GOOGLE_CLIENT_ID = os.environ.get('GOOGLE_CLIENT_ID', '')
    GOOGLE_CLIENT_SECRET = os.environ.get('GOOGLE_CLIENT_SECRET', '')
    GOOGLE_REDIRECT_URI = os.environ.get(
        'GOOGLE_REDIRECT_URI', 'http://localhost:5173/gmail/callback'
    )
    GOOGLE_SCOPES = [
    'https://www.googleapis.com/auth/gmail.readonly'
   ]
    
    # Google Cloud Pub/Sub for Production Webhooks
    PUBSUB_TOPIC = os.environ.get('PUBSUB_TOPIC', '')
    PUBSUB_VERIFICATION_TOKEN = os.environ.get('PUBSUB_VERIFICATION_TOKEN', 'dev-pubsub-token')
    
    # Background Polling Interval in seconds (for local development)
    GMAIL_POLLING_INTERVAL = int(os.environ.get('GMAIL_POLLING_INTERVAL', 60))
    ENABLE_BACKGROUND_POLLING = os.environ.get('ENABLE_BACKGROUND_POLLING', 'false').lower() == 'true'

    # CORS Allowed Origins
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173').split(',')

class DevelopmentConfig(Config):
    DEBUG = True

from sqlalchemy.pool import StaticPool

class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    SQLALCHEMY_ENGINE_OPTIONS = {
        'poolclass': StaticPool,
        'connect_args': {'check_same_thread': False}
    }
    WTF_CSRF_ENABLED = False
    ENABLE_BACKGROUND_POLLING = False

class ProductionConfig(Config):
    DEBUG = False
    # In production, require secure secrets
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'

config_by_name = {
    'development': DevelopmentConfig,
    'testing': TestingConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}
