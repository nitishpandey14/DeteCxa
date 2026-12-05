"""
MailSentra AI - Profile Management Routes
Handles viewing profile, editing names/avatar, password update, and account deletion.
"""

from flask import Blueprint, request, jsonify, g
from app.extensions import db
from app.security.auth_middleware import jwt_required

profile_bp = Blueprint('profile', __name__, url_prefix='/api/profile')


@profile_bp.route('', methods=['GET'])
@jwt_required
def get_profile():
    """Retrieve user profile with connected accounts summary."""
    user = g.current_user
    connected_list = [acc.to_dict() for acc in user.connected_accounts]
    return jsonify({
        'success': True,
        'profile': user.to_dict(),
        'connected_accounts': connected_list
    }), 200


@profile_bp.route('', methods=['PATCH'])
@jwt_required
def update_profile():
    """Update profile fields (full name, username, onboarding state)."""
    user = g.current_user
    data = request.get_json(silent=True) or {}

    if 'full_name' in data and data['full_name'].strip():
        user.full_name = data['full_name'].strip()

    if 'username' in data:
        new_username = data['username'].strip() or None
        if new_username and new_username != user.username:
            from app.models.user import User
            existing = User.query.filter(User.username == new_username, User.id != user.id).first()
            if existing:
                return jsonify({'success': False, 'error': 'Username is already taken.'}), 409
            user.username = new_username
        elif not new_username:
            user.username = None

    if 'has_completed_onboarding' in data:
        user.has_completed_onboarding = bool(data['has_completed_onboarding'])

    if 'avatar_url' in data:
        user.avatar_url = data['avatar_url'].strip()

    db.session.commit()
    return jsonify({
        'success': True,
        'message': 'Profile updated successfully.',
        'user': user.to_dict()
    }), 200


@profile_bp.route('/password', methods=['PATCH'])
@jwt_required
def change_password():
    """Change user password after verifying existing password."""
    user = g.current_user
    data = request.get_json(silent=True) or {}
    current_password = data.get('current_password', '')
    new_password = data.get('new_password', '')

    if not current_password or not new_password:
        return jsonify({'success': False, 'error': 'Both current and new password are required.'}), 400

    if not user.check_password(current_password):
        return jsonify({'success': False, 'error': 'Current password is incorrect.'}), 400

    if len(new_password) < 8:
        return jsonify({'success': False, 'error': 'New password must be at least 8 characters long.'}), 400

    user.set_password(new_password)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Password changed successfully.'}), 200


@profile_bp.route('', methods=['DELETE'])
@jwt_required
def delete_account():
    """Permanently delete user account and associated data."""
    user = g.current_user
    db.session.delete(user)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Account and all associated records deleted permanently.'}), 200
