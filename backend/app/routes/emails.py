"""
MailSentra AI - Email Management & Analysis Routes
Endpoints for manual analysis, history browsing, filtering, search, and details.
"""

from flask import Blueprint, request, jsonify, g
from app.services.email_service import EmailService
from app.security.auth_middleware import jwt_required

emails_bp = Blueprint('emails', __name__, url_prefix='/api/emails')


@emails_bp.route('/analyze', methods=['POST'])
@jwt_required
def analyze_email():
    """Run manual email analysis without requiring Gmail connection and save to history."""
    data = request.get_json(silent=True) or {}
    sender = data.get('sender', '')
    subject = data.get('subject', '')
    body = data.get('body', '')
    urls = data.get('urls', [])

    try:
        result = EmailService.analyze_manual_email(
            user_id=g.user_id,
            sender=sender,
            subject=subject,
            body=body,
            urls=urls
        )
        return jsonify({
            'success': True,
            'email': result
        }), 201
    except ValueError as val_err:
        return jsonify({'success': False, 'error': str(val_err)}), 400
    except Exception as e:
        return jsonify({'success': False, 'error': f'Analysis failed: {str(e)}'}), 500


@emails_bp.route('', methods=['GET'])
@jwt_required
def list_emails():
    """List emails with pagination, category filter, risk filter, search, and sorting."""
    category = request.args.get('category', 'ALL')
    risk = request.args.get('risk', 'ALL')
    search = request.args.get('q', '')
    sort_order = request.args.get('sort', 'desc')
    try:
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 15))
    except ValueError:
        page = 1
        per_page = 15

    results = EmailService.get_user_emails(
        user_id=g.user_id,
        category=category,
        risk=risk,
        search=search,
        page=page,
        per_page=per_page,
        sort_order=sort_order
    )
    return jsonify({
        'success': True,
        'data': results
    }), 200


@emails_bp.route('/<int:email_id>', methods=['GET'])
@jwt_required
def get_email_detail(email_id: int):
    """Retrieve full email details with safety isolation."""
    email = EmailService.get_email_by_id(email_id, g.user_id)
    if not email:
        return jsonify({'success': False, 'error': 'Email not found.'}), 404

    return jsonify({
        'success': True,
        'email': email.to_dict()
    }), 200


@emails_bp.route('/<int:email_id>', methods=['DELETE'])
@jwt_required
def delete_email(email_id: int):
    """Delete single email record."""
    deleted = EmailService.delete_email(email_id, g.user_id)
    if not deleted:
        return jsonify({'success': False, 'error': 'Email not found.'}), 404

    return jsonify({
        'success': True,
        'message': 'Email record removed from audit history.'
    }), 200
