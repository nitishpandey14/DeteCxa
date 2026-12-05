"""
MailSentra AI - Dashboard & Settings Tests
"""


def test_dashboard_stats(client, auth_headers):
    # Add an email
    client.post('/api/emails/analyze', headers=auth_headers, json={
        'sender': 'hr@company.com',
        'subject': 'Benefits Enrollment Period',
        'body': 'Please submit your insurance options before month end.',
    })

    res = client.get('/api/dashboard/stats', headers=auth_headers)
    data = res.get_json()
    assert res.status_code == 200
    assert data['success'] is True
    assert data['stats']['total_emails'] >= 1
    assert 'category_distribution' in data['stats']


def test_user_settings_update(client, auth_headers):
    res = client.get('/api/settings', headers=auth_headers)
    assert res.status_code == 200

    update_res = client.patch('/api/settings', headers=auth_headers, json={
        'auto_detection_enabled': False,
        'polling_frequency_minutes': 15,
        'notification_preferences': {
            'phishing_alerts': True,
            'spam_alerts': True
        }
    })
    data = update_res.get_json()
    assert update_res.status_code == 200
    assert data['success'] is True
    assert data['settings']['auto_detection_enabled'] is False
    assert data['settings']['polling_frequency_minutes'] == 15
