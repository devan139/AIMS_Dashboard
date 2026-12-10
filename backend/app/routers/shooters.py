from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.db import db_cursor
from app.queries import fetch_all_shooters
from app.schemas import ShooterResponse

router = APIRouter(prefix="/api", tags=["shooters"])


@router.get("/shooters", response_model=list[ShooterResponse])
def list_shooters(settings: Settings = Depends(get_settings)):
    with db_cursor(settings) as cursor:
        rows = fetch_all_shooters(cursor)
    return [
        ShooterResponse(
            shooter_id=int(row["shooter_id"]),
            display_name=row["display_name"],
            created_at=row["created_at"],
        )
        for row in rows
    ]
