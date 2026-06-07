from flask import Blueprint, jsonify, request

from audit_log import log_action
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
    phone = (data.get("phone") or "").strip()
    role = (data.get("role") or "User").strip()

    if not is_update or "name" in data:
        if not name:
            return None, "Name is required and cannot be empty"
        if len(name) < 2:
            return None, "Name must be at least 2 characters"
        if len(name) > 100:
            return None, "Name must not exceed 100 characters"

    if not is_update or "email" in data:
        if not email:
            return None, "Email is required and cannot be empty"
        if "@" not in email or "." not in email.split("@")[-1]:
            return None, "Invalid email format"
        if len(email) > 120:
            return None, "Email must not exceed 120 characters"

    if phone:
        if len(phone) < 7:
            return None, "Phone must be at least 7 characters"
        if len(phone) > 20:
            return None, "Phone must not exceed 20 characters"

    if role and len(role) > 50:
        return None, "Role must not exceed 50 characters"

    payload = {
        "name": name or data.get("name", ""),
        "email": email or data.get("email", ""),
        "phone": phone or "",
        "role": role or "User",
    }
    return payload, None


@user_bp.route("", methods=["GET"])
def list_users():
    # Get query parameters
    sort_by = request.args.get("sort_by", "created_at")
    sort_order = request.args.get("sort_order", "desc")
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)
    search = request.args.get("search", "")
    
    result = get_all_users(
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        per_page=per_page,
        search=search,
    )
    return jsonify(result)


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
    
    # Log the action
    ip_address = request.remote_addr
    log_action(
        action="USER_CREATED",
        target_user_id=user["id"],
        details=f"Created user: {payload['name']} ({payload['email']})",
        ip_address=ip_address,
    )
    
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
    
    # Log the action
    ip_address = request.remote_addr
    changes = []
    for key in payload:
        if payload[key] != existing[key]:
            changes.append(f"{key}: {existing[key]} → {payload[key]}")
    
    log_action(
        action="USER_UPDATED",
        target_user_id=user_id,
        details=f"Updated user: {', '.join(changes)}",
        ip_address=ip_address,
    )
    
    return jsonify(user)


@user_bp.route("/<int:user_id>", methods=["DELETE"])
def remove_user(user_id: int):
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    delete_user(user_id)
    
    # Log the action
    ip_address = request.remote_addr
    log_action(
        action="USER_DELETED",
        target_user_id=user_id,
        details=f"Deleted user: {user['name']} ({user['email']})",
        ip_address=ip_address,
    )
    
    return jsonify({"message": "User deleted successfully"})
