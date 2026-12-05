"""
MailSentra AI - Gmail OAuth & Synchronization Endpoints
Handles Google OAuth consent redirect, callback token exchange, status check, manual sync, and disconnect.
"""

import json
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify, g, current_app, redirect
from app.extensions import db
from app.models.connected_account import ConnectedAccount
from app.gmail.oauth import generate_authorization_url, exchange_code_for_credentials
from app.gmail.sync_service import GmailSyncService
from app.gmail.client import GmailClient
from app.security.auth_middleware import jwt_required

gmail_bp = Blueprint('gmail', __name__, url_prefix='/api/gmail')


@gmail_bp.route('/connect', methods=['GET'])
@jwt_required
def connect_gmail():
    """
    Generate Google OAuth authorization URL.
    Embeds user_id into state token to verify upon callback.
    """
    client_id = current_app.config.get('GOOGLE_CLIENT_ID')
    client_secret = current_app.config.get('GOOGLE_CLIENT_SECRET')

    if not client_id or not client_secret:
        return jsonify({
            'success': False,
            'configured': False,
            'error': 'Google OAuth credentials not configured on the backend. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env.',
            'setup_guide': '/gmail/setup-guide'
        }), 400

    state = f"user_{g.user_id}"
    try:
        auth_url = generate_authorization_url(state=state)
        return jsonify({
            'success': True,
            'configured': True,
            'authorization_url': auth_url
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'error': f'Failed to generate authorization URL: {str(e)}'}), 500


@gmail_bp.route('/callback', methods=['GET', 'POST'])
def oauth_callback():
    """
    Google OAuth 2.0 callback endpoint.
    Accepts authorization code, exchanges for tokens, securely stores credentials,
    and runs initial synchronization.
    """
    # Can receive code and state from GET query params or POST json body
    if request.method == 'GET':
        code = request.args.get('code')
        state = request.args.get('state', '')
        error = request.args.get('error')
    else:
        data = request.get_json(silent=True) or {}
        code = data.get('code')
        state = data.get('state', '')
        error = data.get('error')

    if error:
        return jsonify({'success': False, 'error': f'Google OAuth denied or failed: {error}'}), 400

    if not code:
        return jsonify({'success': False, 'error': 'Missing authorization code.'}), 400

    # Extract user ID from state (format: user_<id>)
    user_id = None
    if state.startswith('user_'):
        try:
            user_id = int(state.split('_', 1)[1])
        except ValueError:
            user_id = None

    # Fallback to authorization header if state extraction failed
    if not user_id:
        from app.models.user import User
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            import jwt
            try:
                raw_token = auth_header.split(' ', 1)[1]
                decoded = jwt.decode(raw_token, current_app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
                user_id = decoded.get('sub')
            except Exception:
                pass

    if not user_id:
        return jsonify({'success': False, 'error': 'State validation failed. User context not found.'}), 400

    try:
        creds_dict = exchange_code_for_credentials(code=code, state=state)
        client = GmailClient(creds_dict)
        account_email = client.get_user_email()

        # Update or create ConnectedAccount
        account = ConnectedAccount.query.filter_by(user_id=user_id, provider='gmail').first()
        if not account:
            account = ConnectedAccount(
                user_id=user_id,
                provider='gmail'
            )
            db.session.add(account)

        account.account_email = account_email
        account.set_credentials(creds_dict)
        account.granted_scopes = ','.join(creds_dict.get('scopes', []))
        account.connection_status = 'connected'
        account.error_message = None
        db.session.commit()

        # Trigger initial sync
        sync_result = GmailSyncService.sync_account(account, max_emails=10)

        # If accessed via browser redirect directly, redirect to frontend dashboard
        if request.method == 'GET' and 'text/html' in request.headers.get('Accept', ''):
            frontend_url = current_app.config.get('CORS_ORIGINS', ['http://localhost:5173'])[0]
            return redirect(f"{frontend_url}/dashboard?connected=true")

        return jsonify({
            'success': True,
            'message': f'Successfully connected Gmail account ({account_email}).',
            'account': account.to_dict(),
            'sync_result': sync_result
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': f'Failed to process OAuth callback: {str(e)}'}), 500


@gmail_bp.route('/status', methods=['GET'])
@jwt_required
def get_gmail_status():
    """Retrieve connection status, mailbox email, and last sync timestamp."""
    account = ConnectedAccount.query.filter_by(user_id=g.user_id, provider='gmail').first()
    client_id = current_app.config.get('GOOGLE_CLIENT_ID')
    is_configured = bool(client_id and current_app.config.get('GOOGLE_CLIENT_SECRET'))

    if not account or account.connection_status != 'connected':
        return jsonify({
            'success': True,
            'is_connected': False,
            'is_configured': is_configured,
            'account': account.to_dict() if account else None
        }), 200

    return jsonify({
        'success': True,
        'is_connected': True,
        'is_configured': is_configured,
        'account': account.to_dict()
    }), 200


@gmail_bp.route('/sync', methods=['POST'])
@jwt_required
def trigger_sync():
    """Trigger manual on-demand synchronization of connected mailbox."""
    account = ConnectedAccount.query.filter_by(user_id=g.user_id, provider='gmail').first()
    if not account or account.connection_status != 'connected':
        return jsonify({
            'success': False,
            'error': 'No connected Gmail account found. Please connect your Gmail mailbox first.'
        }), 400

    result = GmailSyncService.sync_account(account, max_emails=15)
    return jsonify({
        'success': result.get('success', False),
        'result': result
    }), 200 if result.get('success') else 500


@gmail_bp.route('/disconnect', methods=['POST'])
@jwt_required
def disconnect_gmail():
    """Safely disconnect Gmail account and remove stored credentials."""
    account = ConnectedAccount.query.filter_by(user_id=g.user_id, provider='gmail').first()
    if not account:
        return jsonify({'success': True, 'message': 'No connected account was found.'}), 200

    # Stop watch if possible
    try:
        creds = account.get_credentials()
        if creds:
            client = GmailClient(creds)
            client.stop_watch()
    except Exception:
        pass

    db.session.delete(account)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Gmail account disconnected successfully. Stored credentials have been securely purged.'
    }), 200
