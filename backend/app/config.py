from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
import os
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_DIR / ".env", override=False)

_PLACEHOLDERS = {
    "YOUR_DATABASE_USERNAME",
    "YOUR_DATABASE_PASSWORD",
    "YOUR_MYSQL_SERVER_HOST",
}


def _parse_int(value: str | None, default: int) -> int:
    if value is None or not value.strip():
        return default
    try:
        return int(value.strip())
    except ValueError:
        return -1


def _parse_cors_origins(value: str | None) -> list[str]:
    if not value or not value.strip():
        return [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]
    return [origin.strip() for origin in value.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    db_host: str
    db_port: int
    db_name: str
    db_user: str
    db_password: str
    db_connect_timeout: int
    cors_origins: list[str]

    def validate_db(self) -> tuple[bool, str]:
        if not self.db_host:
            return False, "Database host (AIMS_DB_HOST) is missing."
        if self.db_port <= 0 or self.db_port > 65535:
            return False, "Database port (AIMS_DB_PORT) must be between 1 and 65535."
        if not self.db_name:
            return False, "Database name (AIMS_DB_NAME) is missing."
        if not self.db_user or self.db_user in _PLACEHOLDERS:
            return False, "Database username (AIMS_DB_USER) is missing or unconfigured."
        if not self.db_password or self.db_password in _PLACEHOLDERS:
            return False, "Database password (AIMS_DB_PASSWORD) is missing or unconfigured."
        return True, ""


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings(
        db_host=os.getenv("AIMS_DB_HOST", "127.0.0.1").strip(),
        db_port=_parse_int(os.getenv("AIMS_DB_PORT"), 3306),
        db_name=os.getenv("AIMS_DB_NAME", "aim_shooting_db").strip(),
        db_user=os.getenv("AIMS_DB_USER", "").strip(),
        db_password=os.getenv("AIMS_DB_PASSWORD", ""),
        db_connect_timeout=max(1, _parse_int(os.getenv("AIMS_DB_CONNECT_TIMEOUT"), 5)),
        cors_origins=_parse_cors_origins(os.getenv("CORS_ORIGINS")),
    )
