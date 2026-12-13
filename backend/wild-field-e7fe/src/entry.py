
from flask import Flask, jsonify
from workers import wsgi

app = Flask(__name__)

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "platform": "DeteCxa",
        "message": "Flask Worker is running"
    }), 200

Default = wsgi.entrypoint(app)
