"""
MailSentra AI - ConnectedAccount Model
Stores OAuth connection state, encrypted tokens, and synchronization checkpoints.
"""

from datetime import datetime, timezone
import json
from app.extensions import db
from app.security.encryption import encrypt_token, decrypt_token


class ConnectedAccount(db.Model):
    __tablename__ = 'connected_accounts'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    provider = db.Column(db.String(50), default='gmail', nullable=False)
    account_email = db.Column(db.String(120), nullable=True)
    encrypted_credentials = db.Column(db.Text, nullable=True)
    granted_scopes = db.Column(db.Text, nullable=True)
    connection_status = db.Column(db.String(30), default='connected') # connected, disconnected, error, expired
    last_sync_at = db.Column(db.DateTime, nullable=True)
    history_checkpoint = db.Column(db.String(100), nullable=True) # Gmail History ID for incremental sync
    error_message = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationship to emails received through this connected mailbox
    emails = db.relationship('Email', backref='connected_account', lazy=True)

    def set_credentials(self, creds_dict: dict):
        """Encrypt and store credentials JSON dict."""
        json_str = json.dumps(creds_dict)
        self.encrypted_credentials = encrypt_token(json_str)

    def get_credentials(self) -> dict:
        """Decrypt credentials and return dictionary."""
        if not self.encrypted_credentials:
            return {}
        decrypted_str = decrypt_token(self.encrypted_credentials)
        try:
            return json.loads(decrypted_str)
        except Exception:
            return {}

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'provider': self.provider,
            'account_email': self.account_email or '',
            'connection_status': self.connection_status,
            'granted_scopes': self.granted_scopes.split(',') if self.granted_scopes else [],
            'last_sync_at': self.last_sync_at.isoformat() if self.last_sync_at else None,
            'history_checkpoint': self.history_checkpoint,
            'error_message': self.error_message or '',
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
