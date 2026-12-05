"""
MailSentra AI - JWT Authentication & Authorization Middleware
Provides token creation, verification, and route-protection decorators.
"""

from functools import wraps
from datetime import datetime, timezone, timedelta
import jwt
from flask import request, jsonify, current_app, g


def generate_access_token(user_id: int, email: str) -> str:
    """Generate a signed JWT access token for the given user."""
    expires_in = current_app.config.get('JWT_ACCESS_TOKEN_EXPIRES', timedelta(hours=24))
    payload = {
        'sub': str(user_id),
        'email': email,
        'iat': datetime.now(timezone.utc),
        'exp': datetime.now(timezone.utc) + expires_in,
        'type': 'access'
    }
    secret = current_app.config.get('JWT_SECRET_KEY')
    return jwt.encode(payload, secret, algorithm='HS256')


def generate_reset_token(user_id: int, email: str) -> str:
    """Generate an expiring password reset token valid for 1 hour."""
    payload = {
        'sub': str(user_id),
        'email': email,
        'iat': datetime.now(timezone.utc),
        'exp': datetime.now(timezone.utc) + timedelta(hours=1),
        'type': 'reset'
    }
    secret = current_app.config.get('JWT_SECRET_KEY')
    return jwt.encode(payload, secret, algorithm='HS256')


def verify_reset_token(token: str):
    """Verify password reset token and return payload if valid."""
    secret = current_app.config.get('JWT_SECRET_KEY')
    try:
        payload = jwt.decode(token, secret, algorithms=['HS256'])
        if payload.get('type') != 'reset':
            return None
        return payload
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None


def jwt_required(f):
    """Decorator to require a valid JWT access token on API endpoints."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization', None)
        token = None

        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ', 1)[1].strip()
        elif request.cookies.get('access_token'):
            token = request.cookies.get('access_token')

        if not token:
            return jsonify({
                'success': False,
                'error': 'Authentication required. Missing Bearer token.'
            }), 401

        secret = current_app.config.get('JWT_SECRET_KEY')
        try:
            payload = jwt.decode(token, secret, algorithms=['HS256'])
            if payload.get('type') != 'access':
                return jsonify({'success': False, 'error': 'Invalid token type.'}), 401
            
            user_id = int(payload.get('sub'))
            # Import User model inside function to avoid circular imports
            from app.models.user import User
            user = User.query.get(user_id)
            if not user:
                return jsonify({'success': False, 'error': 'User not found or account deactivated.'}), 401

            g.current_user = user
            g.user_id = user_id
        except jwt.ExpiredSignatureError:
            return jsonify({'success': False, 'error': 'Authentication session expired. Please sign in again.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'success': False, 'error': 'Invalid authentication token.'}), 401

        return f(*args, **kwargs)

    return decorated_function
