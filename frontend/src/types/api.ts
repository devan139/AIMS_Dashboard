export interface HealthResponse {
  status: string;
  api: string;
  database: string;
  database_name: string;
  host: string;
  port: number;
  detail: string;
}

export interface Shooter {
  shooter_id: number;
  display_name: string;
  created_at: string | null;
}

export interface ShotDistribution {
  bullseye: number;
  inner: number;
  middle: number;
  outer: number;
  outside_hit: number;
  miss: number;
}

export interface CompletionDistributionItem {
  completion_reason: string;
  count: number;
}

export interface DashboardSummary {
  total_sessions: number;
  total_shots: number;
  average_score: number;
  best_score: number;
  overall_accuracy_percentage: number;
  total_bullseyes: number;
  bullseye_percentage: number;
  average_session_duration_seconds: number;
  total_shooters: number;
  shot_distribution: ShotDistribution;
  completion_distribution: CompletionDistributionItem[];
}

export interface DashboardTrendPoint {
  session_date: string;
  number_of_sessions: number;
  average_score: number;
  best_score: number;
  accuracy_percentage: number;
  total_shots: number;
}

export interface SessionSummaryItem {
  session_id: number;
  shooter_id: number;
  shooter_name: string;
  scenario_name: string;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number;
  completion_reason: string | null;
  total_score: number;
  shot_count: number;
  hit_count: number;
  miss_count: number;
  accuracy_percentage: number;
}

export interface PaginatedSessionsResponse {
  items: SessionSummaryItem[];
  page: number;
  page_size: number;
  total_records: number;
  total_pages: number;
}

export interface SessionDetail extends SessionSummaryItem {
  created_at: string | null;
  sum_of_shot_points: number;
  score_consistent: boolean;
  consistency_status: string;
}

export interface ShotDetailItem {
  shot_id: number;
  shot_order: number;
  fired_at: string;
  elapsed_ms: number;
  mouse_x: number;
  mouse_y: number;
  is_hit: boolean;
  points: number;
  scoring_zone: string;
  impact_x: number | null;
  impact_y: number | null;
  impact_z: number | null;
}

export interface DashboardFilters {
  shooterId: number | null;
  fromDate: string;
  toDate: string;
}
