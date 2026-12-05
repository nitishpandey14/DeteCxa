"""
MailSentra AI - Notifications Routes
Endpoints for retrieving alerts, marking notifications as read, and batch updates.
"""

from flask import Blueprint, request, jsonify, g
from app.services.notification_service import NotificationService
from app.security.auth_middleware import jwt_required

notifications_bp = Blueprint('notifications', __name__, url_prefix='/api/notifications')


@notifications_bp.route('', methods=['GET'])
@jwt_required
def get_notifications():
    """Retrieve list of user notifications and unread counter."""
    data = NotificationService.get_user_notifications(g.user_id)
    return jsonify({
        'success': True,
        'notifications': data['notifications'],
        'unread_count': data['unread_count']
    }), 200


@notifications_bp.route('/<int:notification_id>/read', methods=['PATCH'])
@jwt_required
def mark_read(notification_id: int):
    """Mark a single notification as read."""
    success = NotificationService.mark_as_read(notification_id, g.user_id)
    if not success:
        return jsonify({'success': False, 'error': 'Notification not found.'}), 404
    return jsonify({'success': True, 'message': 'Notification marked as read.'}), 200


@notifications_bp.route('/read-all', methods=['POST'])
@jwt_required
def mark_all_read():
    """Mark all unread notifications as read."""
    count = NotificationService.mark_all_as_read(g.user_id)
    return jsonify({
        'success': True,
        'message': f'Marked {count} notifications as read.'
    }), 200
