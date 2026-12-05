"""
MailSentra AI - Email API & User Isolation Tests
"""

import json
from app.models.user import User
from app.security.auth_middleware import generate_access_token


def test_manual_analysis_creates_record(client, auth_headers, sample_user):
    res = client.post('/api/emails/analyze', headers=auth_headers, json={
        'sender': 'Wells Fargo Alerts <service@wellsfargo-verify.click>',
        'subject': 'Immediate action: verify debit card pin',
        'body': 'Your debit card has been blocked. Enter your PIN at http://192.168.1.10/pin within 24 hours.',
        'urls': ['http://192.168.1.10/pin']
    })
    data = res.get_json()
    assert res.status_code == 201
    assert data['success'] is True
    assert data['email']['primary_category'] == 'PHISHING'
    assert data['email']['user_id'] == sample_user.id


def test_list_and_filter_emails(client, auth_headers):
    # Submit one email
    client.post('/api/emails/analyze', headers=auth_headers, json={
        'sender': 'colleague@work.org',
        'subject': 'Daily Standup',
        'body': 'Meeting starts in 5 minutes.',
    })

    # List all
    res = client.get('/api/emails', headers=auth_headers)
    data = res.get_json()
    assert res.status_code == 200
    assert data['success'] is True
    assert data['data']['total'] >= 1


def test_user_data_isolation(client, app, auth_headers, sample_user):
    # User 1 creates an email
    res1 = client.post('/api/emails/analyze', headers=auth_headers, json={
        'sender': 'confidential@bank.com',
        'subject': 'Secret Financial Statement',
        'body': 'Account balance details.',
    })
    email_id = res1.get_json()['email']['id']

    # Create User 2
    with app.app_context():
        user2 = User(
            full_name="Attacker User",
            email="attacker@external.com",
            username="attacker"
        )
        user2.set_password("Password123!")
        from app.extensions import db
        db.session.add(user2)
        db.session.commit()
        token2 = generate_access_token(user2.id, user2.email)
        headers2 = {'Authorization': f'Bearer {token2}'}

    # User 2 attempts to read User 1's email -> Should return 404
    res_unauth_read = client.get(f'/api/emails/{email_id}', headers=headers2)
    assert res_unauth_read.status_code == 404

    # User 2 attempts to delete User 1's email -> Should return 404
    res_unauth_del = client.delete(f'/api/emails/{email_id}', headers=headers2)
    assert res_unauth_del.status_code == 404
