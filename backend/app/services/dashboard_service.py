"""
MailSentra AI - Dashboard Service Layer
Computes real-time metrics, threat breakdowns, trend aggregations,
and mailbox connectivity telemetry directly from the database.
"""

from datetime import datetime, timezone, timedelta
from sqlalchemy import func
from app.models.email import Email
from app.models.connected_account import ConnectedAccount


class DashboardService:
    @classmethod
    def get_stats(cls, user_id: int) -> dict:
        """Calculate live category breakdown and risk distribution for user."""
        # 1. Total emails count
        total_emails = Email.query.filter_by(user_id=user_id).count()

        # 2. Count by primary category
        categories = ['SAFE', 'SPAM', 'PHISHING', 'SUSPICIOUS', 'PROMOTIONAL', 'NO_REPLY']
        category_counts = {cat: 0 for cat in categories}
        cat_query = db_session = Email.query.with_entities(
            Email.primary_category, func.count(Email.id)
        ).filter_by(user_id=user_id).group_by(Email.primary_category).all()

        for cat, cnt in cat_query:
            if cat in category_counts:
                category_counts[cat] = cnt

        # 3. Count by risk level
        risk_levels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
        risk_counts = {r: 0 for r in risk_levels}
        risk_query = Email.query.with_entities(
            Email.risk_level, func.count(Email.id)
        ).filter_by(user_id=user_id).group_by(Email.risk_level).all()

        for r, cnt in risk_query:
            if r in risk_counts:
                risk_counts[r] = cnt

        # 4. Recent analyzed emails (last 5)
        recent_emails = Email.query.filter_by(user_id=user_id)\
            .order_by(Email.received_at.desc())\
            .limit(5)\
            .all()

        # 5. High-risk phishing alerts (last 3 critical or high threat emails)
        high_risk_alerts = Email.query.filter(
            Email.user_id == user_id,
            Email.risk_level.in_(['HIGH', 'CRITICAL'])
        ).order_by(Email.received_at.desc()).limit(3).all()

        # 6. Connected account status
        connected_account = ConnectedAccount.query.filter_by(user_id=user_id, provider='gmail').first()
        gmail_status = {
            'is_connected': connected_account.connection_status == 'connected' if connected_account else False,
            'account_email': connected_account.account_email if connected_account else None,
            'last_sync_at': connected_account.last_sync_at.isoformat() if (connected_account and connected_account.last_sync_at) else None,
            'status': connected_account.connection_status if connected_account else 'disconnected'
        }

        return {
            'total_emails': total_emails,
            'safe_emails': category_counts['SAFE'],
            'spam_emails': category_counts['SPAM'],
            'phishing_emails': category_counts['PHISHING'],
            'suspicious_emails': category_counts['SUSPICIOUS'],
            'promotional_emails': category_counts['PROMOTIONAL'],
            'no_reply_emails': category_counts['NO_REPLY'],
            'category_distribution': [
                {'name': 'Safe', 'value': category_counts['SAFE'], 'color': '#16A34A'},
                {'name': 'Spam', 'value': category_counts['SPAM'], 'color': '#F59E0B'},
                {'name': 'Phishing', 'value': category_counts['PHISHING'], 'color': '#DC2626'},
                {'name': 'Suspicious', 'value': category_counts['SUSPICIOUS'], 'color': '#EA580C'},
                {'name': 'Promotional', 'value': category_counts['PROMOTIONAL'], 'color': '#38BDF8'},
                {'name': 'No-Reply', 'value': category_counts['NO_REPLY'], 'color': '#64748B'}
            ],
            'risk_distribution': risk_counts,
            'recent_emails': [e.to_dict() for e in recent_emails],
            'high_risk_alerts': [e.to_dict() for e in high_risk_alerts],
            'gmail_status': gmail_status
        }

    @classmethod
    def get_trends(cls, user_id: int, days: int = 7) -> list:
        """Calculate daily threat detection trends over the past N days."""
        now = datetime.now(timezone.utc)
        start_date = now - timedelta(days=days - 1)

        # Initialize day buckets
        daily_buckets = {}
        for i in range(days):
            d = (start_date + timedelta(days=i)).strftime('%Y-%m-%d')
            daily_buckets[d] = {
                'date': (start_date + timedelta(days=i)).strftime('%b %d'),
                'safe': 0,
                'spam': 0,
                'phishing': 0,
                'promotional': 0,
                'no_reply': 0,
                'total': 0
            }

        # Query emails in range
        emails = Email.query.filter(
            Email.user_id == user_id,
            Email.received_at >= start_date
        ).all()

        for e in emails:
            day_str = e.received_at.strftime('%Y-%m-%d')
            if day_str in daily_buckets:
                daily_buckets[day_str]['total'] += 1
                cat = e.primary_category.lower()
                if cat == 'safe':
                    daily_buckets[day_str]['safe'] += 1
                elif cat == 'spam':
                    daily_buckets[day_str]['spam'] += 1
                elif cat in ('phishing', 'suspicious'):
                    daily_buckets[day_str]['phishing'] += 1
                elif cat == 'promotional':
                    daily_buckets[day_str]['promotional'] += 1
                elif cat == 'no_reply':
                    daily_buckets[day_str]['no_reply'] += 1

        return list(daily_buckets.values())
