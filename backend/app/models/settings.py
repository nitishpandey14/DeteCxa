"""
MailSentra AI - UserSettings Model
Stores user configuration preferences for automatic detection and notification thresholds.
"""

from datetime import datetime, timezone
import json
from app.extensions import db


class UserSettings(db.Model):
    __tablename__ = 'user_settings'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False, index=True)
    
    auto_detection_enabled = db.Column(db.Boolean, default=True)
    polling_frequency_minutes = db.Column(db.Integer, default=5)
    
    # JSON-encoded preference dictionaries
    notification_preferences_json = db.Column(db.Text, nullable=True)
    classification_preferences_json = db.Column(db.Text, nullable=True)
    
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    DEFAULT_NOTIFICATION_PREFERENCES = {
        'phishing_alerts': True,
        'spam_alerts': False,
        'sync_status': True,
        'weekly_digest': True
    }

    DEFAULT_CLASSIFICATION_PREFERENCES = {
        'high_sensitivity': True,
        'flag_suspicious_urls': True,
        'flag_display_name_spoof': True,
        'auto_categorize_promotions': True,
        'auto_categorize_noreply': True
    }

    def get_notification_preferences(self) -> dict:
        if not self.notification_preferences_json:
            return self.DEFAULT_NOTIFICATION_PREFERENCES.copy()
        try:
            stored = json.loads(self.notification_preferences_json)
            base = self.DEFAULT_NOTIFICATION_PREFERENCES.copy()
            base.update(stored)
            return base
        except Exception:
            return self.DEFAULT_NOTIFICATION_PREFERENCES.copy()

    def set_notification_preferences(self, prefs: dict):
        self.notification_preferences_json = json.dumps(prefs)

    def get_classification_preferences(self) -> dict:
        if not self.classification_preferences_json:
            return self.DEFAULT_CLASSIFICATION_PREFERENCES.copy()
        try:
            stored = json.loads(self.classification_preferences_json)
            base = self.DEFAULT_CLASSIFICATION_PREFERENCES.copy()
            base.update(stored)
            return base
        except Exception:
            return self.DEFAULT_CLASSIFICATION_PREFERENCES.copy()

    def set_classification_preferences(self, prefs: dict):
        self.classification_preferences_json = json.dumps(prefs)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'auto_detection_enabled': self.auto_detection_enabled,
            'polling_frequency_minutes': self.polling_frequency_minutes,
            'notification_preferences': self.get_notification_preferences(),
            'classification_preferences': self.get_classification_preferences(),
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
