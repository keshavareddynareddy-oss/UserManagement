"""JWT Authentication module"""

import os
from datetime import datetime, timedelta, timezone
from functools import wraps

import jwt
from flask import jsonify, request

SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")


def generate_token(user_id: int, expires_in_hours: int = 24) -> str:
    """Generate JWT token"""
    payload = {
        "user_id": user_id,
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc) + timedelta(hours=expires_in_hours),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


def verify_token(token: str) -> dict | None:
    """Verify JWT token and return payload"""
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        return None


def token_required(f):
    """Decorator to protect routes with JWT"""

    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        # Check for token in headers
        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            try:
                token = auth_header.split(" ")[1]
            except IndexError:
                return jsonify({"message": "Invalid authorization header"}), 401

        if not token:
            return jsonify({"message": "Token is missing"}), 401

        payload = verify_token(token)
        if not payload:
            return jsonify({"message": "Invalid or expired token"}), 401

        request.user_id = payload.get("user_id")
        return f(*args, **kwargs)

    return decorated
