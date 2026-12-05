"""
MailSentra AI - Authentication Routes
Registration, Login, Session Check, Password Recovery, and Logout.
"""

from datetime import datetime, timezone
import re
from flask import Blueprint, request, jsonify, g
from app.extensions import db
from app.models.user import User
from app.models.settings import UserSettings
from app.security.auth_middleware import (
    generate_access_token,
    generate_reset_token,
    verify_reset_token,
    jwt_required
)

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


def is_valid_email(email: str) -> bool:
    regex = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
    return bool(re.match(regex, email))


@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user account."""
    data = request.get_json(silent=True) or {}
    full_name = data.get('full_name', '').strip()
    email = data.get('email', '').strip().lower()
    username = data.get('username', '').strip() or None
    password = data.get('password', '')
    confirm_password = data.get('confirm_password', '')

    # Validation
    errors = {}
    if not full_name:
        errors['full_name'] = 'Full name is required.'
    if not email or not is_valid_email(email):
        errors['email'] = 'A valid email address is required.'
    if not password:
        errors['password'] = 'Password is required.'
    elif len(password) < 8:
        errors['password'] = 'Password must be at least 8 characters long.'
    elif confirm_password and password != confirm_password:
        errors['confirm_password'] = 'Passwords do not match.'

    if errors:
        return jsonify({'success': False, 'errors': errors}), 400

    # Uniqueness check
    if User.query.filter_by(email=email).first():
        return jsonify({'success': False, 'errors': {'email': 'This email address is already registered.'}}), 409

    if username and User.query.filter_by(username=username).first():
        return jsonify({'success': False, 'errors': {'username': 'This username is already taken.'}}), 409

    try:
        user = User(
            full_name=full_name,
            email=email,
            username=username,
            has_completed_onboarding=False
        )
        user.set_password(password)
        db.session.add(user)
        db.session.flush()

        # Create default user settings
        settings = UserSettings(user_id=user.id)
        db.session.add(settings)
        db.session.commit()

        token = generate_access_token(user.id, user.email)
        return jsonify({
            'success': True,
            'message': 'Account created successfully.',
            'token': token,
            'user': user.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': f'Failed to create account: {str(e)}'}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    """Authenticate user with email and password."""
    data = request.get_json(silent=True) or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'success': False, 'error': 'Email and password are required.'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'success': False, 'error': 'Invalid email or password.'}), 401

    if not user.is_active:
        return jsonify({'success': False, 'error': 'Account has been deactivated. Please contact support.'}), 403

    token = generate_access_token(user.id, user.email)
    return jsonify({
        'success': True,
        'message': 'Sign in successful.',
        'token': token,
        'user': user.to_dict()
    }), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required
def get_current_user():
    """Return currently authenticated user profile."""
    return jsonify({
        'success': True,
        'user': g.current_user.to_dict()
    }), 200


@auth_bp.route('/logout', methods=['POST'])
def logout():
    """Logout endpoint to clear client state."""
    response = jsonify({'success': True, 'message': 'Signed out successfully.'})
    response.delete_cookie('access_token')
    return response, 200


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    """Initiate password recovery by returning a secure reset token."""
    data = request.get_json(silent=True) or {}
    email = data.get('email', '').strip().lower()

    if not email:
        return jsonify({'success': False, 'error': 'Email is required.'}), 400

    user = User.query.filter_by(email=email).first()
    if not user:
        # Prevent user enumeration by returning standard response
        return jsonify({
            'success': True,
            'message': 'If that email address is registered, a password recovery link has been generated.'
        }), 200

    reset_token = generate_reset_token(user.id, user.email)
    # In local development, return token in response for testing
    return jsonify({
        'success': True,
        'message': 'Password recovery token generated successfully.',
        'reset_token': reset_token,
        'reset_url': f"/reset-password?token={reset_token}"
    }), 200


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """Reset user password using valid token."""
    data = request.get_json(silent=True) or {}
    token = data.get('token', '').strip()
    new_password = data.get('password', '')

    if not token or not new_password:
        return jsonify({'success': False, 'error': 'Token and new password are required.'}), 400

    if len(new_password) < 8:
        return jsonify({'success': False, 'error': 'New password must be at least 8 characters long.'}), 400

    payload = verify_reset_token(token)
    if not payload:
        return jsonify({'success': False, 'error': 'Invalid or expired password reset token.'}), 400

    user_id = payload.get('sub')
    user = User.query.get(user_id)
    if not user:
        return jsonify({'success': False, 'error': 'User not found.'}), 404

    user.set_password(new_password)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Password has been reset successfully. You may now sign in with your new password.'
    }), 200
