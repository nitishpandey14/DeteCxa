"""
MailSentra AI - UserSettings Routes
Endpoints for managing auto-detection toggles and notification preferences.
"""

from flask import Blueprint, request, jsonify, g
from app.extensions import db
from app.models.settings import UserSettings
from app.security.auth_middleware import jwt_required

settings_bp = Blueprint('settings', __name__, url_prefix='/api/settings')


@settings_bp.route('', methods=['GET'])
@jwt_required
def get_settings():
    """Retrieve settings for authenticated user."""
    settings = UserSettings.query.filter_by(user_id=g.user_id).first()
    if not settings:
        settings = UserSettings(user_id=g.user_id)
        db.session.add(settings)
        db.session.commit()

    return jsonify({
        'success': True,
        'settings': settings.to_dict()
    }), 200


@settings_bp.route('', methods=['PATCH'])
@jwt_required
def update_settings():
    """Update user security and notification settings."""
    settings = UserSettings.query.filter_by(user_id=g.user_id).first()
    if not settings:
        settings = UserSettings(user_id=g.user_id)
        db.session.add(settings)

    data = request.get_json(silent=True) or {}

    if 'auto_detection_enabled' in data:
        settings.auto_detection_enabled = bool(data['auto_detection_enabled'])

    if 'polling_frequency_minutes' in data:
        try:
            settings.polling_frequency_minutes = max(1, int(data['polling_frequency_minutes']))
        except ValueError:
            pass

    if 'notification_preferences' in data and isinstance(data['notification_preferences'], dict):
        current_prefs = settings.get_notification_preferences()
        current_prefs.update(data['notification_preferences'])
        settings.set_notification_preferences(current_prefs)

    if 'classification_preferences' in data and isinstance(data['classification_preferences'], dict):
        current_class_prefs = settings.get_classification_preferences()
        current_class_prefs.update(data['classification_preferences'])
        settings.set_classification_preferences(current_class_prefs)

    db.session.commit()
    return jsonify({
        'success': True,
        'message': 'Preferences saved successfully.',
        'settings': settings.to_dict()
    }), 200
