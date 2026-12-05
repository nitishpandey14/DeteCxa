"""
MailSentra AI - Notification Model
Stores user-facing alerts and security advisories.
"""

from datetime import datetime, timezone
from app.extensions import db


class Notification(db.Model):
    __tablename__ = 'notifications'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    email_id = db.Column(db.Integer, db.ForeignKey('emails.id', ondelete='SET NULL'), nullable=True, index=True)
    
    # Types: phishing_alert, spam_detected, sync_complete, sync_error, system_info
    notification_type = db.Column(db.String(50), nullable=False, default='phishing_alert')
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    severity = db.Column(db.String(20), default='info') # info, warning, danger, success
    is_read = db.Column(db.Boolean, default=False, index=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'email_id': self.email_id,
            'notification_type': self.notification_type,
            'title': self.title,
            'message': self.message,
            'severity': self.severity,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
