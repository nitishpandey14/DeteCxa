"""
DeteCxa - Application Factory
Creates and configures the Flask application, database bindings, CORS, and API routes.
"""

import os
from flask import Flask, jsonify
from config import config_by_name
from app.extensions import db, migrate, cors
from app.routes.auth import auth_bp
from app.routes.profile import profile_bp
from app.routes.emails import emails_bp
from app.routes.dashboard import dashboard_bp
from app.routes.gmail import gmail_bp
from app.gmail.webhook import webhook_bp
from app.routes.notifications import notifications_bp
from app.routes.settings import settings_bp
from app.routes.model import model_bp
from app.gmail.poller import start_poller


def create_app(config_name=None):
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')

    app = Flask(__name__)
    config_obj = config_by_name.get(config_name, config_by_name['default'])
    app.config.from_object(config_obj)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config.get('CORS_ORIGINS', '*')}}, supports_credentials=True)

    # Register API blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(emails_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(gmail_bp)
    app.register_blueprint(webhook_bp)
    app.register_blueprint(notifications_bp)
    app.register_blueprint(settings_bp)
    app.register_blueprint(model_bp)

    # Health check route
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'platform': 'DeteCxa',
            'version': '1.0.0',
            'environment': config_name
        }), 200

    # Initialize database tables on startup
    with app.app_context():
        from app.models import User, ConnectedAccount, Email, Notification, UserSettings  # Ensure all models are registered
        db.create_all()

    # Start background poller if enabled
    start_poller(app)

    return app
