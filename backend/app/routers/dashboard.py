from datetime import date
from fastapi import APIRouter, Depends, Query

from app.config import Settings, get_settings
from app.db import db_cursor
from app.queries import fetch_dashboard_summary, fetch_dashboard_trends, validate_date_range
from app.schemas import (
    CompletionDistributionItem,
    DashboardSummaryResponse,
    DashboardTrendPoint,
    ShotDistribution,
)

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


def _safe_percentage(numerator: int, denominator: int) -> float:
    if denominator <= 0:
        return 0.0
    return round((numerator * 100.0) / denominator, 2)


@router.get("/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    shooter_id: int | None = Query(default=None, ge=1),
    from_date: date | None = Query(default=None),
    to_date: date | None = Query(default=None),
    settings: Settings = Depends(get_settings),
):
    validate_date_range(from_date, to_date)

    with db_cursor(settings) as cursor:
        raw = fetch_dashboard_summary(cursor, shooter_id, from_date, to_date)

    s_row = raw["session_row"]
    sh_row = raw["shot_row"]

    total_sessions = int(s_row.get("total_sessions") or 0)
    total_shots = int(sh_row.get("total_shots") or 0)
    total_hits = int(sh_row.get("total_hits") or 0)
    total_bullseyes = int(sh_row.get("bullseye_count") or 0)

    return DashboardSummaryResponse(
        total_sessions=total_sessions,
        total_shots=total_shots,
        average_score=round(float(s_row.get("average_score") or 0.0), 2),
        best_score=int(s_row.get("best_score") or 0),
        overall_accuracy_percentage=_safe_percentage(total_hits, total_shots),
        total_bullseyes=total_bullseyes,
        bullseye_percentage=_safe_percentage(total_bullseyes, total_shots),
        average_session_duration_seconds=round(
            float(s_row.get("average_session_duration_seconds") or 0.0), 2
        ),
        total_shooters=raw["total_shooters"],
        shot_distribution=ShotDistribution(
            bullseye=total_bullseyes,
            inner=int(sh_row.get("inner_count") or 0),
            middle=int(sh_row.get("middle_count") or 0),
            outer=int(sh_row.get("outer_count") or 0),
            outside_hit=int(sh_row.get("outside_hit_count") or 0),
            miss=int(sh_row.get("miss_count") or 0),
        ),
        completion_distribution=[
            CompletionDistributionItem(
                completion_reason=row["completion_reason"],
                count=int(row["count"]),
            )
            for row in raw["completion_rows"]
        ],
    )


@router.get("/trends", response_model=list[DashboardTrendPoint])
def get_dashboard_trends(
    shooter_id: int | None = Query(default=None, ge=1),
    from_date: date | None = Query(default=None),
    to_date: date | None = Query(default=None),
    settings: Settings = Depends(get_settings),
):
    validate_date_range(from_date, to_date)

    with db_cursor(settings) as cursor:
        rows = fetch_dashboard_trends(cursor, shooter_id, from_date, to_date)

    return [
        DashboardTrendPoint(
            session_date=row["session_date"],
            number_of_sessions=int(row["number_of_sessions"] or 0),
            average_score=round(float(row["average_score"] or 0.0), 2),
            best_score=int(row["best_score"] or 0),
            accuracy_percentage=_safe_percentage(
                int(row["total_hits"] or 0),
                int(row["total_shots"] or 0),
            ),
            total_shots=int(row["total_shots"] or 0),
        )
        for row in rows
    ]
