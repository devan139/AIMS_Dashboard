from datetime import date
import math
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query

from app.config import Settings, get_settings
from app.db import db_cursor
from app.queries import (
    fetch_paginated_sessions,
    fetch_session_detail,
    fetch_session_shots,
    session_exists,
    validate_date_range,
)
from app.schemas import (
    PaginatedSessionsResponse,
    SessionDetailResponse,
    SessionSummaryItem,
    ShotDetailItem,
)

router = APIRouter(prefix="/api", tags=["sessions"])


def _compute_accuracy(hit_count: int, recorded_shot_count: int, session_shot_count: int) -> float:
    denom = recorded_shot_count if recorded_shot_count > 0 else session_shot_count
    if denom <= 0:
        return 0.0
    return round((hit_count * 100.0) / denom, 2)


def _classify_zone(is_hit: bool, points: int) -> str:
    if not is_hit:
        return "Miss"
    zone_map = {10: "Bullseye", 8: "Inner", 6: "Middle", 4: "Outer", 0: "Outside Hit"}
    return zone_map.get(points, "Hit")


def _to_session_summary(row: dict[str, Any]) -> SessionSummaryItem:
    hit_count = int(row.get("hit_count") or 0)
    miss_count = int(row.get("miss_count") or 0)
    recorded_shot_count = int(row.get("recorded_shot_count") or 0)
    shot_count = int(row.get("shot_count") or 0)

    return SessionSummaryItem(
        session_id=int(row["session_id"]),
        shooter_id=int(row["shooter_id"]),
        shooter_name=row["shooter_name"],
        scenario_name=row["scenario_name"],
        started_at=row["started_at"],
        ended_at=row["ended_at"],
        duration_seconds=int(row["duration_seconds"]),
        completion_reason=row["completion_reason"],
        total_score=int(row["total_score"]),
        shot_count=shot_count,
        hit_count=hit_count,
        miss_count=miss_count,
        accuracy_percentage=_compute_accuracy(hit_count, recorded_shot_count, shot_count),
    )


@router.get("/sessions", response_model=PaginatedSessionsResponse)
def list_sessions(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    shooter_id: int | None = Query(default=None, ge=1),
    from_date: date | None = Query(default=None),
    to_date: date | None = Query(default=None),
    settings: Settings = Depends(get_settings),
):
    validate_date_range(from_date, to_date)

    with db_cursor(settings) as cursor:
        total_records, rows = fetch_paginated_sessions(
            cursor, page, page_size, shooter_id, from_date, to_date
        )

    total_pages = math.ceil(total_records / page_size) if total_records > 0 else 0
    return PaginatedSessionsResponse(
        items=[_to_session_summary(row) for row in rows],
        page=page,
        page_size=page_size,
        total_records=total_records,
        total_pages=total_pages,
    )


@router.get("/sessions/{session_id}", response_model=SessionDetailResponse)
def get_session_detail(session_id: int, settings: Settings = Depends(get_settings)):
    with db_cursor(settings) as cursor:
        row = fetch_session_detail(cursor, session_id)

    if row is None:
        raise HTTPException(status_code=404, detail=f"Session {session_id} was not found.")

    base = _to_session_summary(row)
    sum_points = int(row.get("sum_of_shot_points") or 0)
    consistent = sum_points == base.total_score

    return SessionDetailResponse(
        **base.model_dump(),
        created_at=row["created_at"],
        sum_of_shot_points=sum_points,
        score_consistent=consistent,
        consistency_status="MATCH" if consistent else "MISMATCH",
    )


@router.get("/sessions/{session_id}/shots", response_model=list[ShotDetailItem])
def get_session_shots(session_id: int, settings: Settings = Depends(get_settings)):
    with db_cursor(settings) as cursor:
        if not session_exists(cursor, session_id):
            raise HTTPException(status_code=404, detail=f"Session {session_id} was not found.")
        rows = fetch_session_shots(cursor, session_id)

    return [
        ShotDetailItem(
            shot_id=int(row["shot_id"]),
            shot_order=int(row["shot_order"]),
            fired_at=row["fired_at"],
            elapsed_ms=int(row["elapsed_ms"]),
            mouse_x=float(row["mouse_x"]),
            mouse_y=float(row["mouse_y"]),
            is_hit=bool(row["is_hit"]),
            points=int(row["points"]),
            scoring_zone=_classify_zone(bool(row["is_hit"]), int(row["points"])),
            impact_x=float(row["impact_x"]) if row["impact_x"] is not None else None,
            impact_y=float(row["impact_y"]) if row["impact_y"] is not None else None,
            impact_z=float(row["impact_z"]) if row["impact_z"] is not None else None,
        )
        for row in rows
    ]
