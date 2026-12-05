"""
MailSentra AI - Authentication Tests
"""

import json
from app.models.user import User


def test_register_success(client):
    res = client.post('/api/auth/register', json={
        'full_name': 'Test Officer',
        'email': 'officer@mailsentra.org',
        'password': 'StrongPassword2026!',
        'confirm_password': 'StrongPassword2026!'
    })
    data = res.get_json()
    assert res.status_code == 201
    assert data['success'] is True
    assert 'token' in data
    assert data['user']['email'] == 'officer@mailsentra.org'


def test_register_duplicate_email(client, sample_user):
    res = client.post('/api/auth/register', json={
        'full_name': 'Another User',
        'email': sample_user.email,
        'password': 'StrongPassword2026!',
        'confirm_password': 'StrongPassword2026!'
    })
    data = res.get_json()
    assert res.status_code == 409
    assert data['success'] is False
    assert 'email' in data['errors']


def test_login_success(client, sample_user):
    res = client.post('/api/auth/login', json={
        'email': sample_user.email,
        'password': 'SecureP@ssw0rd123!'
    })
    data = res.get_json()
    assert res.status_code == 200
    assert data['success'] is True
    assert 'token' in data
    assert data['user']['email'] == sample_user.email


def test_login_invalid_password(client, sample_user):
    res = client.post('/api/auth/login', json={
        'email': sample_user.email,
        'password': 'WrongPassword123'
    })
    data = res.get_json()
    assert res.status_code == 401
    assert data['success'] is False


def test_get_current_user_me(client, auth_headers, sample_user):
    res = client.get('/api/auth/me', headers=auth_headers)
    data = res.get_json()
    assert res.status_code == 200
    assert data['success'] is True
    assert data['user']['email'] == sample_user.email


def test_get_me_unauthorized(client):
    res = client.get('/api/auth/me')
    assert res.status_code == 401
