import sqlite3
from datetime import datetime
from typing import Any

from config import DATABASE_PATH


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                phone TEXT,
                role TEXT DEFAULT 'User',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def row_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "phone": row["phone"] or "",
        "role": row["role"] or "User",
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def get_all_users(
    sort_by: str = "created_at",
    sort_order: str = "desc",
    page: int = 1,
    per_page: int = 10,
    search: str = "",
) -> dict[str, Any]:
    # Validate sort parameters
    allowed_sort_columns = {"id", "name", "email", "phone", "role", "created_at", "updated_at"}
    sort_by = sort_by if sort_by in allowed_sort_columns else "created_at"
    sort_order = "ASC" if sort_order.lower() == "asc" else "DESC"
    
    # Ensure valid pagination
    page = max(1, page)
    per_page = max(1, min(100, per_page))  # Limit max items per page to 100
    
    # Build search query
    search_term = f"%{search.strip()}%" if search else ""
    where_clause = ""
    params: list[Any] = []
    
    if search:
        where_clause = "WHERE name LIKE ? OR email LIKE ? OR phone LIKE ? OR role LIKE ?"
        params = [search_term, search_term, search_term, search_term]
    
    with get_connection() as conn:
        # Get total count
        count_query = f"SELECT COUNT(*) as total FROM users {where_clause}"
        total = conn.execute(count_query, params).fetchone()["total"]
        
        # Get paginated results
        offset = (page - 1) * per_page
        query = f"""
            SELECT * FROM users
            {where_clause}
            ORDER BY {sort_by} {sort_order}
            LIMIT ? OFFSET ?
        """
        rows = conn.execute(query, params + [per_page, offset]).fetchall()
    
    users = [row_to_dict(r) for r in rows]
    total_pages = (total + per_page - 1) // per_page
    
    return {
        "data": users,
        "pagination": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": total_pages,
        },
    }


def get_user_by_id(user_id: int) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE id = ?", (user_id,)
        ).fetchone()
    return row_to_dict(row) if row else None


def get_user_by_email(email: str) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE email = ?", (email.lower().strip(),)
        ).fetchone()
    return row_to_dict(row) if row else None


def create_user(data: dict[str, Any]) -> dict[str, Any]:
    now = datetime.utcnow().isoformat()
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO users (name, email, phone, role, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                data["name"].strip(),
                data["email"].lower().strip(),
                data.get("phone", "").strip() or None,
                data.get("role", "User").strip() or "User",
                now,
                now,
            ),
        )
        conn.commit()
        user_id = cursor.lastrowid
    user = get_user_by_id(user_id)
    assert user is not None
    return user


def update_user(user_id: int, data: dict[str, Any]) -> dict[str, Any] | None:
    existing = get_user_by_id(user_id)
    if not existing:
        return None

    now = datetime.utcnow().isoformat()
    with get_connection() as conn:
        conn.execute(
            """
            UPDATE users
            SET name = ?, email = ?, phone = ?, role = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                data.get("name", existing["name"]).strip(),
                data.get("email", existing["email"]).lower().strip(),
                data.get("phone", existing["phone"]).strip() or None,
                data.get("role", existing["role"]).strip() or "User",
                now,
                user_id,
            ),
        )
        conn.commit()
    return get_user_by_id(user_id)


def delete_user(user_id: int) -> bool:
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
        conn.commit()
        return cursor.rowcount > 0


def seed_sample_users() -> None:
    samples = [
        {
            "name": "Alice Johnson",
            "email": "alice@example.com",
            "phone": "555-0101",
            "role": "Admin",
        },
        {
            "name": "Bob Smith",
            "email": "bob@example.com",
            "phone": "555-0102",
            "role": "User",
        },
        {
            "name": "Carol Williams",
            "email": "carol@example.com",
            "phone": "555-0103",
            "role": "User",
        },
    ]
    with get_connection() as conn:
        count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    if count == 0:
        for sample in samples:
            create_user(sample)
