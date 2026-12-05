"""
MailSentra AI - Email Model
Stores analyzed email metadata, classification outcome, explainable triggers, and headers.
"""

from datetime import datetime, timezone
import json
from app.extensions import db


class Email(db.Model):
    __tablename__ = 'emails'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    connected_account_id = db.Column(db.Integer, db.ForeignKey('connected_accounts.id', ondelete='SET NULL'), nullable=True, index=True)
    
    # Gmail or external provider identifier
    provider_message_id = db.Column(db.String(120), nullable=True, index=True)
    
    # Core fields
    sender = db.Column(db.String(255), nullable=False, index=True)
    sender_email = db.Column(db.String(255), nullable=True, index=True)
    sender_name = db.Column(db.String(255), nullable=True)
    subject = db.Column(db.String(500), nullable=False, default='(No Subject)', index=True)
    snippet = db.Column(db.Text, nullable=True)
    received_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    # Classification & Security Engine Outputs
    # Categories: SAFE, SPAM, PHISHING, SUSPICIOUS, PROMOTIONAL, NO_REPLY
    primary_category = db.Column(db.String(50), nullable=False, default='SAFE', index=True)
    
    # Risk levels: LOW, MEDIUM, HIGH, CRITICAL
    risk_level = db.Column(db.String(20), nullable=False, default='LOW', index=True)
    
    # Machine Learning / Hybrid confidence score (0.00 to 100.00%)
    confidence_score = db.Column(db.Float, nullable=False, default=95.0)

    # JSON formatted payloads for explainability and safety
    explanation_json = db.Column(db.Text, nullable=True)
    headers_summary_json = db.Column(db.Text, nullable=True)
    extracted_urls_json = db.Column(db.Text, nullable=True)

    processing_status = db.Column(db.String(30), default='analyzed') # analyzed, pending, failed
    analyzed_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Notifications linked to this email analysis
    notifications = db.relationship('Notification', backref='email', cascade='all, delete-orphan', lazy=True)

    # Helper getters/setters for JSON payloads
    def set_explanation(self, explanation_obj: dict):
        self.explanation_json = json.dumps(explanation_obj)

    def get_explanation(self) -> dict:
        if not self.explanation_json:
            return {}
        try:
            return json.loads(self.explanation_json)
        except Exception:
            return {}

    def set_headers_summary(self, headers_obj: dict):
        self.headers_summary_json = json.dumps(headers_obj)

    def get_headers_summary(self) -> dict:
        if not self.headers_summary_json:
            return {}
        try:
            return json.loads(self.headers_summary_json)
        except Exception:
            return {}

    def set_extracted_urls(self, urls_list: list):
        self.extracted_urls_json = json.dumps(urls_list)

    def get_extracted_urls(self) -> list:
        if not self.extracted_urls_json:
            return []
        try:
            return json.loads(self.extracted_urls_json)
        except Exception:
            return []

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'connected_account_id': self.connected_account_id,
            'provider_message_id': self.provider_message_id,
            'sender': self.sender,
            'sender_email': self.sender_email or '',
            'sender_name': self.sender_name or '',
            'subject': self.subject,
            'snippet': self.snippet or '',
            'received_at': self.received_at.isoformat() if self.received_at else None,
            'primary_category': self.primary_category,
            'risk_level': self.risk_level,
            'confidence_score': self.confidence_score,
            'explanation': self.get_explanation(),
            'headers_summary': self.get_headers_summary(),
            'extracted_urls': self.get_extracted_urls(),
            'processing_status': self.processing_status,
            'analyzed_at': self.analyzed_at.isoformat() if self.analyzed_at else None
        }
