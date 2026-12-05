"""
DeteCxa - Gmail API Client
Communicates with official Gmail REST API to retrieve mailbox messages,
headers, and clean message body snippets.
"""

import base64
from datetime import datetime, timezone
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from google.auth.transport.requests import Request


class GmailClient:
    def __init__(self, credentials_dict: dict):
        self.credentials_dict = credentials_dict
        self.credentials = Credentials(
            token=credentials_dict.get('token'),
            refresh_token=credentials_dict.get('refresh_token'),
            token_uri=credentials_dict.get('token_uri', 'https://oauth2.googleapis.com/token'),
            client_id=credentials_dict.get('client_id'),
            client_secret=credentials_dict.get('client_secret'),
            scopes=credentials_dict.get('scopes')
        )
        # Refresh if expired
        if self.credentials.expired and self.credentials.refresh_token:
            try:
                self.credentials.refresh(Request())
            except Exception as e:
                print(f"[DeteCxa] Warning refreshing credentials: {e}")

        self.service = build('gmail', 'v1', credentials=self.credentials, cache_discovery=False)

    def get_user_email(self) -> str:
        """Fetch authenticated user's email address."""
        profile = self.service.users().getProfile(userId='me').execute()
        return profile.get('emailAddress', '')

    def list_messages(self, max_results: int = 15, query: str = None, page_token: str = None) -> dict:
        """Fetch list of message IDs from inbox."""
        req = self.service.users().messages().list(
            userId='me',
            maxResults=max_results,
            q=query,
            pageToken=page_token
        )
        return req.execute()

    def get_history(self, start_history_id: str, max_results: int = 50) -> dict:
        """Query Gmail History API starting from checkpoint historyId."""
        req = self.service.users().history().list(
            userId='me',
            startHistoryId=start_history_id,
            maxResults=max_results,
            historyTypes=['messageAdded']
        )
        return req.execute()

    def get_message_detail(self, message_id: str) -> dict:
        """Retrieve and parse full message headers and snippet."""
        msg = self.service.users().messages().get(
            userId='me',
            id=message_id,
            format='full'
        ).execute()

        headers_raw = msg.get('payload', {}).get('headers', [])
        headers = {h.get('name', ''): h.get('value', '') for h in headers_raw}

        # Extract Sender, Subject, Date
        sender = headers.get('From', headers.get('from', 'Unknown Sender'))
        subject = headers.get('Subject', headers.get('subject', '(No Subject)'))
        date_str = headers.get('Date', headers.get('date', ''))

        # Body parsing
        body_text = self._extract_body(msg.get('payload', {}))
        if not body_text:
            body_text = msg.get('snippet', '')

        # Received timestamp
        internal_date = msg.get('internalDate')
        if internal_date:
            received_at = datetime.fromtimestamp(int(internal_date) / 1000.0, tz=timezone.utc)
        else:
            received_at = datetime.now(timezone.utc)

        return {
            'provider_message_id': message_id,
            'history_id': msg.get('historyId'),
            'sender': sender,
            'subject': subject,
            'body': body_text,
            'snippet': msg.get('snippet', body_text[:200]),
            'headers': headers,
            'received_at': received_at
        }

    def _extract_body(self, payload: dict) -> str:
        """Recursively extract plain text body parts from MIME structure."""
        body_content = ""
        mime_type = payload.get('mimeType', '')

        if mime_type == 'text/plain' and 'data' in payload.get('body', {}):
            try:
                data = payload['body']['data']
                decoded = base64.urlsafe_b64decode(data.encode('ASCII')).decode('utf-8', errors='replace')
                return decoded
            except Exception:
                pass

        parts = payload.get('parts', [])
        for part in parts:
            part_mime = part.get('mimeType', '')
            if part_mime == 'text/plain' and 'data' in part.get('body', {}):
                try:
                    data = part['body']['data']
                    return base64.urlsafe_b64decode(data.encode('ASCII')).decode('utf-8', errors='replace')
                except Exception:
                    pass
            elif 'parts' in part:
                extracted = self._extract_body(part)
                if extracted:
                    return extracted

        return body_content

    def setup_watch(self, topic_name: str) -> dict:
        """Configure Google Cloud Pub/Sub watch subscription on mailbox."""
        body = {
            'topicName': topic_name,
            'labelIds': ['INBOX']
        }
        return self.service.users().watch(userId='me', body=body).execute()

    def stop_watch(self):
        """Stop mailbox watch."""
        return self.service.users().stop(userId='me').execute()
