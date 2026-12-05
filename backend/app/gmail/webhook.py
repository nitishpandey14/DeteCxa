"""
DeteCxa - Gmail Push Notifications (Google Cloud Pub/Sub Webhook)
Production endpoint for real-time mailbox push notifications.
"""

import base64
import json
from flask import Blueprint, request, jsonify, current_app
from app.models.connected_account import ConnectedAccount
from app.gmail.sync_service import GmailSyncService

webhook_bp = Blueprint('gmail_webhook', __name__)


@webhook_bp.route('/api/gmail/webhook', methods=['POST'])
def handle_pubsub_push():
    """
    Receives Google Cloud Pub/Sub push notification payloads.
    Decodes the data, extracts emailAddress & historyId, and executes incremental sync.
    """
    # 1. Verification token check
    token = request.args.get('token')
    expected_token = current_app.config.get('PUBSUB_VERIFICATION_TOKEN')
    if expected_token and token != expected_token:
        return jsonify({'error': 'Unauthorized Pub/Sub webhook verification token'}), 403

    envelope = request.get_json(silent=True)
    if not envelope or 'message' not in envelope:
        return jsonify({'error': 'Bad Request: Missing Pub/Sub message payload'}), 400

    pubsub_msg = envelope['message']
    data_b64 = pubsub_msg.get('data')

    if not data_b64:
        return jsonify({'status': 'ignored_no_data'}), 200

    try:
        decoded_bytes = base64.b64decode(data_b64)
        payload = json.loads(decoded_bytes.decode('utf-8'))
        email_address = payload.get('emailAddress')
        history_id = payload.get('historyId')

        if not email_address:
            return jsonify({'status': 'missing_email_address'}), 200

        # Find connected account matching this email
        account = ConnectedAccount.query.filter_by(
            account_email=email_address,
            connection_status='connected'
        ).first()

        if not account:
            return jsonify({'status': 'account_not_found'}), 200

        # Perform immediate incremental sync
        sync_result = GmailSyncService.sync_account(account)
        return jsonify({
            'status': 'processed',
            'email': email_address,
            'synced_count': sync_result.get('new_emails_count', 0)
        }), 200

    except Exception as e:
        print(f"[DeteCxa] Webhook processing exception: {e}")
        return jsonify({'error': str(e)}), 500
