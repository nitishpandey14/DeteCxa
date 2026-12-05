"""
MailSentra AI - Notification Service Layer
Manages security alerts, status announcements, and unread states.
"""

from app.extensions import db
from app.models.notification import Notification


class NotificationService:
    @classmethod
    def get_user_notifications(cls, user_id: int, limit: int = 50) -> dict:
        """Fetch notifications and unread badge count for user."""
        notifications = Notification.query.filter_by(user_id=user_id)\
            .order_by(Notification.created_at.desc())\
            .limit(limit)\
            .all()

        unread_count = Notification.query.filter_by(user_id=user_id, is_read=False).count()

        return {
            'notifications': [n.to_dict() for n in notifications],
            'unread_count': unread_count
        }

    @classmethod
    def mark_as_read(cls, notification_id: int, user_id: int) -> bool:
        """Mark single notification as read."""
        notif = Notification.query.filter_by(id=notification_id, user_id=user_id).first()
        if not notif:
            return False
        notif.is_read = True
        db.session.commit()
        return True

    @classmethod
    def mark_all_as_read(cls, user_id: int) -> int:
        """Mark all unread notifications as read for user."""
        updated = Notification.query.filter_by(user_id=user_id, is_read=False)\
            .update({Notification.is_read: True})
        db.session.commit()
        return updated
