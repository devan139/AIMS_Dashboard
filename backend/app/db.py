from contextlib import contextmanager
from typing import Iterator

from fastapi import HTTPException
import pymysql
from pymysql.cursors import DictCursor

from app.config import Settings


def sanitize_error(message: str, password: str) -> str:
    if not message:
        return "Unknown database error."
    if password:
        return message.replace(password, "***")
    return message


def get_connection(settings: Settings) -> pymysql.connections.Connection:
    return pymysql.connect(
        host=settings.db_host,
        port=settings.db_port,
        user=settings.db_user,
        password=settings.db_password,
        database=settings.db_name,
        connect_timeout=settings.db_connect_timeout,
        read_timeout=settings.db_connect_timeout,
        charset="utf8mb4",
        cursorclass=DictCursor,
        autocommit=True,
    )


def classify_db_error(settings: Settings, exc: Exception) -> str:
    if isinstance(exc, pymysql.err.OperationalError):
        code = exc.args[0] if exc.args else None
        if code == 1045:
            return f"Authentication failed for user '{settings.db_user}' on {settings.db_host}:{settings.db_port}."
        if code == 1049:
            return f"Database '{settings.db_name}' was not found on {settings.db_host}:{settings.db_port}."
        if code == 2003:
            return f"Cannot connect to MySQL server at {settings.db_host}:{settings.db_port}."
        detail = exc.args[1] if len(exc.args) > 1 else str(exc)
        return sanitize_error(f"MySQL operational error ({code}): {detail}", settings.db_password)
    return sanitize_error(f"Database error: {exc}", settings.db_password)


@contextmanager
def db_cursor(settings: Settings) -> Iterator[DictCursor]:
    valid, error_msg = settings.validate_db()
    if not valid:
        raise HTTPException(status_code=503, detail=error_msg)

    conn = None
    cursor = None
    try:
        conn = get_connection(settings)
        cursor = conn.cursor()
        yield cursor
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=503, detail=classify_db_error(settings, exc)) from exc
    finally:
        if cursor is not None:
            try:
                cursor.close()
            except Exception:
                pass
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass


def check_database_health(settings: Settings) -> tuple[bool, str]:
    valid, error_msg = settings.validate_db()
    if not valid:
        return False, error_msg

    conn = None
    cursor = None
    try:
        conn = get_connection(settings)
        cursor = conn.cursor()
        cursor.execute("SELECT 1 AS ok;")
        row = cursor.fetchone()
        if not row or row.get("ok") != 1:
            return False, "Database responded unexpectedly to health query."
        return True, "Connected to MySQL database."
    except Exception as exc:
        return False, classify_db_error(settings, exc)
    finally:
        if cursor is not None:
            try:
                cursor.close()
            except Exception:
                pass
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass
