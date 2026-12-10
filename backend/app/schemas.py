from datetime import date, datetime
from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    api: str
    database: str
    database_name: str
    host: str
    port: int
    detail: str


class ShooterResponse(BaseModel):
    shooter_id: int
    display_name: str
    created_at: datetime | None


class ShotDistribution(BaseModel):
    bullseye: int
    inner: int
    middle: int
    outer: int
    outside_hit: int
    miss: int


class CompletionDistributionItem(BaseModel):
    completion_reason: str
    count: int


class DashboardSummaryResponse(BaseModel):
    total_sessions: int
    total_shots: int
    average_score: float
    best_score: int
    overall_accuracy_percentage: float
    total_bullseyes: int
    bullseye_percentage: float
    average_session_duration_seconds: float
    total_shooters: int
    shot_distribution: ShotDistribution
    completion_distribution: list[CompletionDistributionItem]


class DashboardTrendPoint(BaseModel):
    session_date: date
    number_of_sessions: int
    average_score: float
    best_score: int
    accuracy_percentage: float
    total_shots: int


class SessionSummaryItem(BaseModel):
    session_id: int
    shooter_id: int
    shooter_name: str
    scenario_name: str
    started_at: datetime
    ended_at: datetime | None
    duration_seconds: int
    completion_reason: str | None
    total_score: int
    shot_count: int
    hit_count: int
    miss_count: int
    accuracy_percentage: float


class PaginatedSessionsResponse(BaseModel):
    items: list[SessionSummaryItem]
    page: int
    page_size: int
    total_records: int
    total_pages: int


class SessionDetailResponse(SessionSummaryItem):
    created_at: datetime | None
    sum_of_shot_points: int
    score_consistent: bool
    consistency_status: str


class ShotDetailItem(BaseModel):
    shot_id: int
    shot_order: int
    fired_at: datetime
    elapsed_ms: int
    mouse_x: float
    mouse_y: float
    is_hit: bool
    points: int
    scoring_zone: str
    impact_x: float | None
    impact_y: float | None
    impact_z: float | None
