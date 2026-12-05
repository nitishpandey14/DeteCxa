"""
MailSentra AI - User Model
"""

from datetime import datetime, timezone
import bcrypt
from app.extensions import db


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    username = db.Column(db.String(80), unique=True, nullable=True)
    password_hash = db.Column(db.String(256), nullable=False)
    avatar_url = db.Column(db.String(255), nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    has_completed_onboarding = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    connected_accounts = db.relationship('ConnectedAccount', backref='user', cascade='all, delete-orphan', lazy=True)
    emails = db.relationship('Email', backref='user', cascade='all, delete-orphan', lazy=True)
    notifications = db.relationship('Notification', backref='user', cascade='all, delete-orphan', lazy=True)
    settings = db.relationship('UserSettings', backref='user', uselist=False, cascade='all, delete-orphan', lazy=True)

    def set_password(self, password: str):
        """Hash and store password using bcrypt with salt."""
        salt = bcrypt.gensalt(rounds=12)
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

    def check_password(self, password: str) -> bool:
        """Verify plain text password against stored hash."""
        if not self.password_hash:
            return False
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))

    def to_dict(self):
        """Serialize user data for frontend responses without sensitive secrets."""
        return {
            'id': self.id,
            'full_name': self.full_name,
            'email': self.email,
            'username': self.username or '',
            'avatar_url': self.avatar_url or '',
            'has_completed_onboarding': self.has_completed_onboarding,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
