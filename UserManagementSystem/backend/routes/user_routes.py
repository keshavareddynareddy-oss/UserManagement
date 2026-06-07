from flask import Blueprint, jsonify, request

from models.user import (
    create_user,
    delete_user,
    get_all_users,
    get_user_by_email,
    get_user_by_id,
    update_user,
)

user_bp = Blueprint("users", __name__, url_prefix="/api/users")


def validate_user_payload(data: dict, *, is_update: bool = False) -> tuple[dict | None, str | None]:
    if not data:
        return None, "Request body is required"

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()

    if not is_update or "name" in data:
        if not name:
            return None, "Name is required"

    if not is_update or "email" in data:
        if not email:
            return None, "Email is required"
        if "@" not in email or "." not in email.split("@")[-1]:
            return None, "Invalid email format"

    payload = {
        "name": name or data.get("name", ""),
        "email": email or data.get("email", ""),
        "phone": (data.get("phone") or "").strip(),
        "role": (data.get("role") or "User").strip() or "User",
    }
    return payload, None


@user_bp.route("", methods=["GET"])
def list_users():
    users = get_all_users()
    return jsonify(users)


@user_bp.route("/<int:user_id>", methods=["GET"])
def get_user(user_id: int):
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404
    return jsonify(user)


@user_bp.route("", methods=["POST"])
def add_user():
    payload, error = validate_user_payload(request.get_json(silent=True) or {})
    if error:
        return jsonify({"message": error}), 400

    if get_user_by_email(payload["email"]):
        return jsonify({"message": "Email already exists"}), 409

    user = create_user(payload)
    return jsonify(user), 201


@user_bp.route("/<int:user_id>", methods=["PUT"])
def edit_user(user_id: int):
    existing = get_user_by_id(user_id)
    if not existing:
        return jsonify({"message": "User not found"}), 404

    payload, error = validate_user_payload(
        request.get_json(silent=True) or {}, is_update=True
    )
    if error:
        return jsonify({"message": error}), 400

    if payload["email"] != existing["email"]:
        if get_user_by_email(payload["email"]):
            return jsonify({"message": "Email already exists"}), 409

    user = update_user(user_id, payload)
    return jsonify(user)


@user_bp.route("/<int:user_id>", methods=["DELETE"])
def remove_user(user_id: int):
    if not get_user_by_id(user_id):
        return jsonify({"message": "User not found"}), 404

    delete_user(user_id)
    return jsonify({"message": "User deleted successfully"})
