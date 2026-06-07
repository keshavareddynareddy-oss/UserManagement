from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from flask_restx import Api

load_dotenv()

from audit_log import init_audit_db
from config import CORS_ORIGINS
from models.user import init_db, seed_sample_users
from routes.user_routes import user_bp


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app, origins=CORS_ORIGINS, supports_credentials=True)

    init_db()
    init_audit_db()
    seed_sample_users()

    app.register_blueprint(user_bp)

    # API Documentation with Swagger
    api = Api(
        app,
        version="1.0.0",
        title="User Management API",
        description="RESTful API for managing users with CRUD, pagination, sorting, and search",
        doc="/api/docs",
    )

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({
            "status": "ok",
            "message": "User Management API is running",
            "version": "1.0.0"
        })

    # Global error handlers
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({"message": "Bad request", "error": str(error)}), 400

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"message": "Resource not found"}), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({"message": "Internal server error", "error": str(error)}), 500

    return app


if __name__ == "__main__":
    application = create_app()
    application.run(host="0.0.0.0", port=5000, debug=True)
