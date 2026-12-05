"""
MailSentra AI - Classification Engine Tests
"""

from app.ml.classifier import EmailClassificationEngine


def test_classify_phishing_brand_spoofing():
    analysis = EmailClassificationEngine.analyze(
        sender="PayPal Security <alert-update@paypa1-security.xyz>",
        subject="URGENT: Your account has been suspended! Verify immediately",
        body="Dear customer, someone accessed your funds. Click http://192.168.1.1/login to enter your password and Social Security Number within 24 hours.",
        urls=["http://192.168.1.1/login"]
    )
    assert analysis['primary_category'] == 'PHISHING'
    assert analysis['risk_level'] in ('HIGH', 'CRITICAL')
    assert len(analysis['explanation']['reasons']) > 0
    assert analysis['confidence_score'] >= 75.0


def test_classify_promotional_newsletter():
    analysis = EmailClassificationEngine.analyze(
        sender="marketing@fashionstore.com",
        subject="Weekend Flash Sale - 40% Off Everything!",
        body="Use coupon code FLASH40 to save 40% on all orders. Free shipping over $50. Unsubscribe anytime.",
        headers={'List-Unsubscribe': '<mailto:unsub@fashionstore.com>'}
    )
    assert analysis['primary_category'] == 'PROMOTIONAL'
    assert analysis['risk_level'] == 'LOW'


def test_classify_no_reply_notification():
    analysis = EmailClassificationEngine.analyze(
        sender="no-reply@accounts.google.com",
        subject="Security alert: New login detected",
        body="Your account was logged into from a new Windows workstation. If this was you, no action is needed.",
    )
    assert analysis['primary_category'] == 'NO_REPLY'
    assert analysis['risk_level'] == 'LOW'


def test_classify_safe_colleague_email():
    analysis = EmailClassificationEngine.analyze(
        sender="sarah.jenkins@company.org",
        subject="Quarterly team sync notes",
        body="Hi team, attached are the meeting notes from yesterday. Please review before Friday.",
    )
    assert analysis['primary_category'] == 'SAFE'
    assert analysis['risk_level'] == 'LOW'
