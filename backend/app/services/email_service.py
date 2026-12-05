"""
MailSentra AI - Email Service Layer
Handles email retrieval, search, filtering, pagination, manual analysis, and deletion.
"""

from datetime import datetime, timezone
from sqlalchemy import or_, desc, asc
from app.extensions import db
from app.models.email import Email
from app.models.notification import Notification
from app.ml.classifier import EmailClassificationEngine


class EmailService:
    @classmethod
    def analyze_manual_email(cls, user_id: int, sender: str, subject: str, body: str, urls: list = None) -> dict:
        """Analyze an email submitted manually through the UI without Gmail connection."""
        if not sender or not sender.strip():
            raise ValueError("Sender email address is required.")
        if not subject or not subject.strip():
            raise ValueError("Subject line is required.")
        if not body or not body.strip():
            raise ValueError("Email body content is required.")

        # Run classification engine
        analysis = EmailClassificationEngine.analyze(
            sender=sender.strip(),
            subject=subject.strip(),
            body=body.strip(),
            urls=urls or []
        )

        parsed_sender = EmailClassificationEngine.parse_sender(sender)

        # Persist to database for user's audit history
        email_record = Email(
            user_id=user_id,
            connected_account_id=None,
            provider_message_id=None,
            sender=sender.strip(),
            sender_email=parsed_sender['email'],
            sender_name=parsed_sender['display_name'],
            subject=subject.strip(),
            snippet=body.strip()[:300],
            received_at=datetime.now(timezone.utc),
            primary_category=analysis['primary_category'],
            risk_level=analysis['risk_level'],
            confidence_score=analysis['confidence_score'],
            processing_status='analyzed',
            analyzed_at=datetime.now(timezone.utc)
        )
        email_record.set_explanation(analysis['explanation'])
        email_record.set_headers_summary(analysis['headers_summary'])
        email_record.set_extracted_urls(analysis['extracted_urls'])

        db.session.add(email_record)
        db.session.flush()

        # Trigger notification if threat found
        if analysis['primary_category'] == 'PHISHING' or analysis['risk_level'] in ('HIGH', 'CRITICAL'):
            notif = Notification(
                user_id=user_id,
                email_id=email_record.id,
                notification_type='phishing_alert',
                title=f"Manual Check Alert: {subject[:40]}",
                message=f"Threat detected from {parsed_sender['email'] or sender}. Phishing score: {analysis['confidence_score']}%.",
                severity='danger',
                is_read=False
            )
            db.session.add(notif)

        db.session.commit()
        return email_record.to_dict()

    @classmethod
    def get_user_emails(cls, user_id: int, category: str = None, risk: str = None, search: str = None, page: int = 1, per_page: int = 15, sort_order: str = 'desc') -> dict:
        """Fetch paginated, filtered, and searched emails for authenticated user."""
        query = Email.query.filter_by(user_id=user_id)

        # Category filter
        if category and category.upper() != 'ALL':
            query = query.filter(Email.primary_category == category.upper())

        # Risk filter
        if risk and risk.upper() != 'ALL':
            query = query.filter(Email.risk_level == risk.upper())

        # Search term filter across sender, subject, and snippet
        if search and search.strip():
            term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    Email.subject.ilike(term),
                    Email.sender.ilike(term),
                    Email.snippet.ilike(term)
                )
            )

        # Ordering
        if sort_order.lower() == 'asc':
            query = query.order_by(asc(Email.received_at))
        else:
            query = query.order_by(desc(Email.received_at))

        paginated = query.paginate(page=page, per_page=per_page, error_out=False)

        return {
            'emails': [e.to_dict() for e in paginated.items],
            'total': paginated.total,
            'pages': paginated.pages,
            'current_page': paginated.page,
            'has_next': paginated.has_next,
            'has_prev': paginated.has_prev
        }

    @classmethod
    def get_email_by_id(cls, email_id: int, user_id: int):
        """Retrieve single email ensuring user isolation."""
        email = Email.query.filter_by(id=email_id, user_id=user_id).first()
        return email

    @classmethod
    def delete_email(cls, email_id: int, user_id: int) -> bool:
        """Delete single email record ensuring user isolation."""
        email = Email.query.filter_by(id=email_id, user_id=user_id).first()
        if not email:
            return False
        db.session.delete(email)
        db.session.commit()
        return True
