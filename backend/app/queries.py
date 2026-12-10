from datetime import date, datetime, time, timedelta
from typing import Any

from fastapi import HTTPException
from pymysql.cursors import DictCursor


def validate_date_range(from_date: date | None, to_date: date | None) -> None:
    if from_date is not None and to_date is not None and from_date > to_date:
        raise HTTPException(
            status_code=400,
            detail="Invalid date range: from_date must be less than or equal to to_date.",
        )


def build_session_where(
    shooter_id: int | None,
    from_date: date | None,
    to_date: date | None,
    alias: str = "s",
) -> tuple[str, list[Any]]:
    clauses: list[str] = []
    params: list[Any] = []

    if shooter_id is not None:
        clauses.append(f"{alias}.shooter_id = %s")
        params.append(shooter_id)

    if from_date is not None:
        clauses.append(f"{alias}.started_at >= %s")
        params.append(datetime.combine(from_date, time.min))

    if to_date is not None:
        clauses.append(f"{alias}.started_at < %s")
        params.append(datetime.combine(to_date + timedelta(days=1), time.min))

    if not clauses:
        return "", params

    return "WHERE " + " AND ".join(clauses), params


def fetch_all_shooters(cursor: DictCursor) -> list[dict[str, Any]]:
    cursor.execute(
        """
        SELECT shooter_id, display_name, created_at
        FROM shooters
        ORDER BY shooter_id ASC;
        """
    )
    return list(cursor.fetchall())


def fetch_dashboard_summary(
    cursor: DictCursor,
    shooter_id: int | None,
    from_date: date | None,
    to_date: date | None,
) -> dict[str, Any]:
    where_sql, params = build_session_where(shooter_id, from_date, to_date, alias="s")

    cursor.execute(
        f"""
        SELECT
            COUNT(*) AS total_sessions,
            COALESCE(AVG(s.total_score), 0) AS average_score,
            COALESCE(MAX(s.total_score), 0) AS best_score,
            COALESCE(AVG(s.duration_seconds), 0) AS average_session_duration_seconds,
            COUNT(DISTINCT s.shooter_id) AS active_shooters
        FROM sessions s
        {where_sql};
        """,
        params,
    )
    session_row = cursor.fetchone() or {}

    if shooter_id is None and from_date is None and to_date is None:
        cursor.execute("SELECT COUNT(*) AS total_shooters FROM shooters;")
        shooter_count_row = cursor.fetchone() or {}
        total_shooters = int(shooter_count_row.get("total_shooters") or 0)
    else:
        total_shooters = int(session_row.get("active_shooters") or 0)

    cursor.execute(
        f"""
        SELECT
            COUNT(*) AS total_shots,
            COALESCE(SUM(CASE WHEN sh.is_hit = 1 THEN 1 ELSE 0 END), 0) AS total_hits,
            COALESCE(SUM(CASE WHEN sh.is_hit = 1 AND sh.points = 10 THEN 1 ELSE 0 END), 0) AS bullseye_count,
            COALESCE(SUM(CASE WHEN sh.is_hit = 1 AND sh.points = 8 THEN 1 ELSE 0 END), 0) AS inner_count,
            COALESCE(SUM(CASE WHEN sh.is_hit = 1 AND sh.points = 6 THEN 1 ELSE 0 END), 0) AS middle_count,
            COALESCE(SUM(CASE WHEN sh.is_hit = 1 AND sh.points = 4 THEN 1 ELSE 0 END), 0) AS outer_count,
            COALESCE(SUM(CASE WHEN sh.is_hit = 1 AND sh.points = 0 THEN 1 ELSE 0 END), 0) AS outside_hit_count,
            COALESCE(SUM(CASE WHEN sh.is_hit = 0 THEN 1 ELSE 0 END), 0) AS miss_count
        FROM shots sh
        INNER JOIN sessions s ON sh.session_id = s.session_id
        {where_sql};
        """,
        params,
    )
    shot_row = cursor.fetchone() or {}

    cursor.execute(
        f"""
        SELECT
            COALESCE(NULLIF(TRIM(s.completion_reason), ''), 'Unknown') AS completion_reason,
            COUNT(*) AS count
        FROM sessions s
        {where_sql}
        GROUP BY COALESCE(NULLIF(TRIM(s.completion_reason), ''), 'Unknown')
        ORDER BY count DESC, completion_reason ASC;
        """,
        params,
    )
    completion_rows = list(cursor.fetchall())

    return {
        "session_row": session_row,
        "shot_row": shot_row,
        "completion_rows": completion_rows,
        "total_shooters": total_shooters,
    }


def fetch_dashboard_trends(
    cursor: DictCursor,
    shooter_id: int | None,
    from_date: date | None,
    to_date: date | None,
) -> list[dict[str, Any]]:
    where_sql, params = build_session_where(shooter_id, from_date, to_date, alias="s")
    cursor.execute(
        f"""
        SELECT
            DATE(s.started_at) AS session_date,
            COUNT(*) AS number_of_sessions,
            COALESCE(AVG(s.total_score), 0) AS average_score,
            COALESCE(MAX(s.total_score), 0) AS best_score,
            COALESCE(SUM(sa.shot_total), 0) AS total_shots,
            COALESCE(SUM(sa.hit_total), 0) AS total_hits
        FROM sessions s
        LEFT JOIN (
            SELECT
                session_id,
                COUNT(*) AS shot_total,
                SUM(CASE WHEN is_hit = 1 THEN 1 ELSE 0 END) AS hit_total
            FROM shots
            GROUP BY session_id
        ) sa ON sa.session_id = s.session_id
        {where_sql}
        GROUP BY DATE(s.started_at)
        ORDER BY session_date ASC;
        """,
        params,
    )
    return list(cursor.fetchall())


def fetch_paginated_sessions(
    cursor: DictCursor,
    page: int,
    page_size: int,
    shooter_id: int | None,
    from_date: date | None,
    to_date: date | None,
) -> tuple[int, list[dict[str, Any]]]:
    where_sql, params = build_session_where(shooter_id, from_date, to_date, alias="s")

    cursor.execute(
        f"""
        SELECT COUNT(*) AS total_records
        FROM sessions s
        {where_sql};
        """,
        params,
    )
    total_records = int((cursor.fetchone() or {}).get("total_records") or 0)
    if total_records == 0:
        return 0, []

    offset = (page - 1) * page_size
    cursor.execute(
        f"""
        SELECT
            s.session_id,
            s.shooter_id,
            u.display_name AS shooter_name,
            s.scenario_name,
            s.started_at,
            s.ended_at,
            s.duration_seconds,
            s.completion_reason,
            s.total_score,
            s.shot_count,
            COALESCE(sa.hit_count, 0) AS hit_count,
            COALESCE(sa.miss_count, 0) AS miss_count,
            COALESCE(sa.recorded_shot_count, 0) AS recorded_shot_count
        FROM sessions s
        INNER JOIN shooters u ON s.shooter_id = u.shooter_id
        LEFT JOIN (
            SELECT
                session_id,
                COUNT(*) AS recorded_shot_count,
                SUM(CASE WHEN is_hit = 1 THEN 1 ELSE 0 END) AS hit_count,
                SUM(CASE WHEN is_hit = 0 THEN 1 ELSE 0 END) AS miss_count
            FROM shots
            GROUP BY session_id
        ) sa ON sa.session_id = s.session_id
        {where_sql}
        ORDER BY s.started_at DESC, s.session_id DESC
        LIMIT %s OFFSET %s;
        """,
        params + [page_size, offset],
    )
    return total_records, list(cursor.fetchall())


def fetch_session_detail(cursor: DictCursor, session_id: int) -> dict[str, Any] | None:
    cursor.execute(
        """
        SELECT
            s.session_id,
            s.shooter_id,
            u.display_name AS shooter_name,
            s.scenario_name,
            s.started_at,
            s.ended_at,
            s.duration_seconds,
            s.completion_reason,
            s.total_score,
            s.shot_count,
            s.created_at,
            COALESCE(sa.hit_count, 0) AS hit_count,
            COALESCE(sa.miss_count, 0) AS miss_count,
            COALESCE(sa.recorded_shot_count, 0) AS recorded_shot_count,
            COALESCE(sa.sum_of_shot_points, 0) AS sum_of_shot_points
        FROM sessions s
        INNER JOIN shooters u ON s.shooter_id = u.shooter_id
        LEFT JOIN (
            SELECT
                session_id,
                COUNT(*) AS recorded_shot_count,
                SUM(CASE WHEN is_hit = 1 THEN 1 ELSE 0 END) AS hit_count,
                SUM(CASE WHEN is_hit = 0 THEN 1 ELSE 0 END) AS miss_count,
                SUM(points) AS sum_of_shot_points
            FROM shots
            WHERE session_id = %s
            GROUP BY session_id
        ) sa ON sa.session_id = s.session_id
        WHERE s.session_id = %s
        LIMIT 1;
        """,
        [session_id, session_id],
    )
    return cursor.fetchone()


def session_exists(cursor: DictCursor, session_id: int) -> bool:
    cursor.execute(
        "SELECT 1 AS found FROM sessions WHERE session_id = %s LIMIT 1;",
        [session_id],
    )
    return cursor.fetchone() is not None


def fetch_session_shots(cursor: DictCursor, session_id: int) -> list[dict[str, Any]]:
    cursor.execute(
        """
        SELECT
            shot_id,
            shot_order,
            fired_at,
            elapsed_ms,
            mouse_x,
            mouse_y,
            is_hit,
            points,
            impact_x,
            impact_y,
            impact_z
        FROM shots
        WHERE session_id = %s
        ORDER BY shot_order ASC;
        """,
        [session_id],
    )
    return list(cursor.fetchall())
