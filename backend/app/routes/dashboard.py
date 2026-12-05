"""
MailSentra AI - Dashboard Telemetry Routes
Endpoints for real-time counts, risk distributions, and detection trends.
"""

from flask import Blueprint, jsonify, g
from app.services.dashboard_service import DashboardService
from app.security.auth_middleware import jwt_required

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')


@dashboard_bp.route('/stats', methods=['GET'])
@jwt_required
def get_stats():
    """Retrieve summarized statistics, category counts, and high-risk alerts."""
    stats = DashboardService.get_stats(g.user_id)
    return jsonify({
        'success': True,
        'stats': stats
    }), 200


@dashboard_bp.route('/trends', methods=['GET'])
@jwt_required
def get_trends():
    """Retrieve 7-day email detection trend data for chart visualization."""
    trends = DashboardService.get_trends(g.user_id, days=7)
    return jsonify({
        'success': True,
        'trends': trends
    }), 200
