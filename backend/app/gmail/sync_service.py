"""
DeteCxa - Gmail Synchronization Service
Performs incremental mailbox sync using Gmail History API checkpoints,
handles duplicate prevention, historyId expiration recovery, and notification creation.
"""

from datetime import datetime, timezone
from app.extensions import db
from app.models.connected_account import ConnectedAccount
from app.models.email import Email
from app.models.notification import Notification
from app.gmail.client import GmailClient
from app.ml.classifier import EmailClassificationEngine


class GmailSyncService:
    @classmethod
    def sync_account(cls, account: ConnectedAccount, max_emails: int = 15) -> dict:
        """
        Synchronize new messages for a connected Gmail account.
        Returns summary of analyzed emails.
        """
        credentials_dict = account.get_credentials()
        if not credentials_dict:
            account.connection_status = 'error'
            account.error_message = 'No valid credentials found for connected account'
            db.session.commit()
            return {'success': False, 'error': account.error_message}

        try:
            client = GmailClient(credentials_dict)
            new_message_ids = []
            new_history_id = account.history_checkpoint

            # 1. Check if we have an existing history checkpoint
            if account.history_checkpoint:
                try:
                    history_resp = client.get_history(start_history_id=account.history_checkpoint)
                    history_records = history_resp.get('history', [])
                    for h in history_records:
                        for added in h.get('messagesAdded', []):
                            msg_id = added.get('message', {}).get('id')
                            if msg_id and msg_id not in new_message_ids:
                                new_message_ids.append(msg_id)
                    new_history_id = history_resp.get('historyId', account.history_checkpoint)
                except Exception as hist_err:
                    # History ID expired or invalidated by Google -> fallback to list_messages
                    print(f"[DeteCxa] History API fallback for account {account.id}: {hist_err}")
                    list_resp = client.list_messages(max_results=max_emails)
                    for item in list_resp.get('messages', []):
                        new_message_ids.append(item.get('id'))
            else:
                # Initial sync: pull recent messages
                list_resp = client.list_messages(max_results=max_emails)
                for item in list_resp.get('messages', []):
                    new_message_ids.append(item.get('id'))

            processed_count = 0
            category_counts = {}

            for msg_id in new_message_ids[:max_emails]:
                # 2. Duplicate Prevention
                existing = Email.query.filter_by(
                    user_id=account.user_id,
                    provider_message_id=msg_id
                ).first()
                if existing:
                    continue

                # 3. Fetch full message details
                try:
                    detail = client.get_message_detail(msg_id)
                    if detail.get('history_id'):
                        new_history_id = detail.get('history_id')

                    # 4. Run Machine Learning & Security Engine
                    analysis = EmailClassificationEngine.analyze(
                        sender=detail['sender'],
                        subject=detail['subject'],
                        body=detail['body'],
                        headers=detail['headers']
                    )

                    # 5. Persist Email record
                    parsed_sender = EmailClassificationEngine.parse_sender(detail['sender'])
                    email_record = Email(
                        user_id=account.user_id,
                        connected_account_id=account.id,
                        provider_message_id=msg_id,
                        sender=detail['sender'],
                        sender_email=parsed_sender['email'],
                        sender_name=parsed_sender['display_name'],
                        subject=detail['subject'],
                        snippet=detail['snippet'][:300],
                        received_at=detail['received_at'],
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
                    db.session.flush() # get email_record.id

                    # 6. Trigger Security Notification if high threat detected
                    cat = analysis['primary_category']
                    risk = analysis['risk_level']
                    category_counts[cat] = category_counts.get(cat, 0) + 1

                    if cat == 'PHISHING' or risk in ('HIGH', 'CRITICAL'):
                        notif = Notification(
                            user_id=account.user_id,
                            email_id=email_record.id,
                            notification_type='phishing_alert',
                            title=f"Phishing Alert: {detail['subject'][:40]}",
                            message=f"High-risk email detected from {parsed_sender['email'] or detail['sender']}. Potential threat score: {analysis['confidence_score']}%.",
                            severity='danger',
                            is_read=False
                        )
                        db.session.add(notif)
                    elif cat == 'SPAM':
                        notif = Notification(
                            user_id=account.user_id,
                            email_id=email_record.id,
                            notification_type='spam_detected',
                            title=f"Spam Filtered: {detail['subject'][:40]}",
                            message=f"Spam detected from {detail['sender']}.",
                            severity='warning',
                            is_read=False
                        )
                        db.session.add(notif)

                    processed_count += 1
                except Exception as msg_err:
                    print(f"[DeteCxa] Error analyzing message {msg_id}: {msg_err}")
                    continue

            # Update account state
            account.connection_status = 'connected'
            account.last_sync_at = datetime.now(timezone.utc)
            if new_history_id:
                account.history_checkpoint = str(new_history_id)
            account.error_message = None
            db.session.commit()

            return {
                'success': True,
                'new_emails_count': processed_count,
                'categories': category_counts,
                'last_sync_at': account.last_sync_at.isoformat()
            }

        except Exception as e:
            account.connection_status = 'error'
            account.error_message = str(e)[:250]
            db.session.commit()
            return {'success': False, 'error': str(e)}
