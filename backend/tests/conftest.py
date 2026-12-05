"""
MailSentra AI - Pytest Test Fixtures
"""

import sys
import os
import pytest

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app
from app.extensions import db
from app.models.user import User
from app.models.settings import UserSettings
from app.security.auth_middleware import generate_access_token


@pytest.fixture
def app():
    app = create_app('testing')
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture(autouse=True)
def app_context(app):
    """Keep active app context for the duration of each test."""
    ctx = app.app_context()
    ctx.push()
    yield ctx
    ctx.pop()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def runner(app):
    return app.test_cli_runner()


class UserData:
    def __init__(self, id, email, full_name):
        self.id = id
        self.email = email
        self.full_name = full_name


@pytest.fixture
def sample_user(app):
    user = User(
        full_name="Alex Security",
        email="alex@mailsentra-test.com",
        username="alexsec"
    )
    user.set_password("SecureP@ssw0rd123!")
    db.session.add(user)
    db.session.flush()

    settings = UserSettings(user_id=user.id)
    db.session.add(settings)
    db.session.commit()
    return UserData(user.id, user.email, user.full_name)


@pytest.fixture
def auth_headers(app, sample_user):
    token = generate_access_token(sample_user.id, sample_user.email)
    return {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
