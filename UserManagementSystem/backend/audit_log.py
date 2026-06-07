"""Audit logging module for tracking user actions"""

import sqlite3
from datetime import datetime

from config import DATABASE_PATH


def init_audit_db() -> None:
    """Initialize audit log table"""
    with sqlite3.connect(DATABASE_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                action TEXT NOT NULL,
                user_id INTEGER,
                target_user_id INTEGER,
                details TEXT,
                timestamp TEXT NOT NULL,
                ip_address TEXT
            )
            """
        )
        conn.commit()


def log_action(
    action: str,
    user_id: int | None = None,
    target_user_id: int | None = None,
    details: str | None = None,
    ip_address: str | None = None,
) -> None:
    """Log an action to the audit log"""
    try:
        with sqlite3.connect(DATABASE_PATH) as conn:
            conn.execute(
                """
                INSERT INTO audit_logs (action, user_id, target_user_id, details, timestamp, ip_address)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    action,
                    user_id,
                    target_user_id,
                    details,
                    datetime.utcnow().isoformat(),
                    ip_address,
                ),
            )
            conn.commit()
    except Exception as e:
        print(f"Error logging action: {e}")


def get_audit_logs(
    limit: int = 100, offset: int = 0, action_filter: str | None = None
) -> list[dict]:
    """Retrieve audit logs"""
    with sqlite3.connect(DATABASE_PATH) as conn:
        conn.row_factory = sqlite3.Row

        query = "SELECT * FROM audit_logs WHERE 1=1"
        params = []

        if action_filter:
            query += " AND action LIKE ?"
            params.append(f"%{action_filter}%")

        query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])

        rows = conn.execute(query, params).fetchall()
        return [dict(row) for row in rows]


def clear_old_audit_logs(days: int = 90) -> None:
    """Delete audit logs older than specified days"""
    with sqlite3.connect(DATABASE_PATH) as conn:
        conn.execute(
            """
            DELETE FROM audit_logs
            WHERE datetime(timestamp) < datetime('now', '-' || ? || ' days')
            """,
            (days,),
        )
        conn.commit()
