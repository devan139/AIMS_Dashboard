import type {
  DashboardFilters,
  DashboardSummary,
  DashboardTrendPoint,
  PaginatedSessionsResponse,
  SessionDetail,
  Shooter,
  ShotDetailItem,
} from '../types/api';

export const SAMPLE_SHOOTERS: Shooter[] = [
  {
    shooter_id: 2,
    display_name: 'Shooter_01',
    created_at: '2026-12-02T14:18:40.000Z',
  },
];

export const SAMPLE_SHOTS_BY_SESSION: Record<number, ShotDetailItem[]> = {
  103: [
    { shot_id: 1031, shot_order: 1, fired_at: '2026-12-07T14:22:15.000Z', elapsed_ms: 1420, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.918, impact_y: 1.171, impact_z: -17.366 },
    { shot_id: 1032, shot_order: 2, fired_at: '2026-12-07T14:22:16.500Z', elapsed_ms: 2920, mouse_x: 1280, mouse_y: 800, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.995, impact_y: 1.182, impact_z: -17.366 },
    { shot_id: 1033, shot_order: 3, fired_at: '2026-12-07T14:22:18.100Z', elapsed_ms: 4520, mouse_x: 1278, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.892, impact_y: 1.148, impact_z: -17.366 },
    { shot_id: 1034, shot_order: 4, fired_at: '2026-12-07T14:22:19.600Z', elapsed_ms: 6020, mouse_x: 1281, mouse_y: 801, is_hit: true, points: 6, scoring_zone: 'Middle', impact_x: -3.655, impact_y: 1.215, impact_z: -17.366 },
    { shot_id: 1035, shot_order: 5, fired_at: '2026-12-07T14:22:21.200Z', elapsed_ms: 7620, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.901, impact_y: 1.192, impact_z: -17.366 },
    { shot_id: 1036, shot_order: 6, fired_at: '2026-12-07T14:22:22.700Z', elapsed_ms: 9120, mouse_x: 1279, mouse_y: 800, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.825, impact_y: 1.245, impact_z: -17.366 },
    { shot_id: 1037, shot_order: 7, fired_at: '2026-12-07T14:22:24.300Z', elapsed_ms: 10720, mouse_x: 1280, mouse_y: 799, is_hit: true, points: 4, scoring_zone: 'Outer', impact_x: -4.215, impact_y: 1.055, impact_z: -17.366 },
    { shot_id: 1038, shot_order: 8, fired_at: '2026-12-07T14:22:25.800Z', elapsed_ms: 12220, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.885, impact_y: 1.158, impact_z: -17.366 },
    { shot_id: 1039, shot_order: 9, fired_at: '2026-12-07T14:22:27.400Z', elapsed_ms: 13820, mouse_x: 1279, mouse_y: 800, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.982, impact_y: 1.088, impact_z: -17.366 },
    { shot_id: 1040, shot_order: 10, fired_at: '2026-12-07T14:22:28.900Z', elapsed_ms: 15320, mouse_x: 1280, mouse_y: 800, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.812, impact_y: 1.112, impact_z: -17.366 },
  ],
  102: [
    { shot_id: 1021, shot_order: 1, fired_at: '2026-12-07T13:45:10.000Z', elapsed_ms: 1180, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 0, scoring_zone: 'Outside Hit', impact_x: -3.572, impact_y: 1.459, impact_z: -17.366 },
    { shot_id: 1022, shot_order: 2, fired_at: '2026-12-07T13:45:11.600Z', elapsed_ms: 2780, mouse_x: 1279, mouse_y: 800, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.908, impact_y: 1.168, impact_z: -17.366 },
    { shot_id: 1023, shot_order: 3, fired_at: '2026-12-07T13:45:13.200Z', elapsed_ms: 4380, mouse_x: 1280, mouse_y: 800, is_hit: false, points: 0, scoring_zone: 'Miss', impact_x: null, impact_y: null, impact_z: null },
    { shot_id: 1024, shot_order: 4, fired_at: '2026-12-07T13:45:14.700Z', elapsed_ms: 5880, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.992, impact_y: 1.175, impact_z: -17.366 },
    { shot_id: 1025, shot_order: 5, fired_at: '2026-12-07T13:45:16.100Z', elapsed_ms: 7280, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.898, impact_y: 1.142, impact_z: -17.366 },
    { shot_id: 1026, shot_order: 6, fired_at: '2026-12-07T13:45:17.600Z', elapsed_ms: 8780, mouse_x: 1280, mouse_y: 800, is_hit: true, points: 6, scoring_zone: 'Middle', impact_x: -3.725, impact_y: 0.995, impact_z: -17.366 },
    { shot_id: 1027, shot_order: 7, fired_at: '2026-12-07T13:45:19.000Z', elapsed_ms: 10180, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.845, impact_y: 1.258, impact_z: -17.366 },
    { shot_id: 1028, shot_order: 8, fired_at: '2026-12-07T13:45:20.400Z', elapsed_ms: 11580, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.914, impact_y: 1.179, impact_z: -17.366 },
    { shot_id: 1029, shot_order: 9, fired_at: '2026-12-07T13:45:21.900Z', elapsed_ms: 13080, mouse_x: 1280, mouse_y: 800, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -4.022, impact_y: 1.145, impact_z: -17.366 },
    { shot_id: 1030, shot_order: 10, fired_at: '2026-12-07T13:45:23.400Z', elapsed_ms: 14580, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.895, impact_y: 1.185, impact_z: -17.366 },
  ],
  101: [
    { shot_id: 1011, shot_order: 1, fired_at: '2026-12-02T15:10:02.000Z', elapsed_ms: 1510, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.902, impact_y: 1.162, impact_z: -17.366 },
    { shot_id: 1012, shot_order: 2, fired_at: '2026-12-02T15:10:03.600Z', elapsed_ms: 3110, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.915, impact_y: 1.178, impact_z: -17.366 },
    { shot_id: 1013, shot_order: 3, fired_at: '2026-12-02T15:10:05.100Z', elapsed_ms: 4610, mouse_x: 1280, mouse_y: 800, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.815, impact_y: 1.235, impact_z: -17.366 },
    { shot_id: 1014, shot_order: 4, fired_at: '2026-12-02T15:10:06.700Z', elapsed_ms: 6210, mouse_x: 1279, mouse_y: 800, is_hit: true, points: 6, scoring_zone: 'Middle', impact_x: -4.115, impact_y: 1.035, impact_z: -17.366 },
    { shot_id: 1015, shot_order: 5, fired_at: '2026-12-02T15:10:08.200Z', elapsed_ms: 7710, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.889, impact_y: 1.155, impact_z: -17.366 },
    { shot_id: 1016, shot_order: 6, fired_at: '2026-12-02T15:10:09.800Z', elapsed_ms: 9310, mouse_x: 1280, mouse_y: 800, is_hit: false, points: 0, scoring_zone: 'Miss', impact_x: null, impact_y: null, impact_z: null },
    { shot_id: 1017, shot_order: 7, fired_at: '2026-12-02T15:10:11.400Z', elapsed_ms: 10910, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.988, impact_y: 1.092, impact_z: -17.366 },
    { shot_id: 1018, shot_order: 8, fired_at: '2026-12-02T15:10:12.900Z', elapsed_ms: 12410, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 10, scoring_zone: 'Bullseye', impact_x: -3.912, impact_y: 1.169, impact_z: -17.366 },
    { shot_id: 1019, shot_order: 9, fired_at: '2026-12-02T15:10:14.400Z', elapsed_ms: 13910, mouse_x: 1280, mouse_y: 800, is_hit: true, points: 4, scoring_zone: 'Outer', impact_x: -3.595, impact_y: 1.185, impact_z: -17.366 },
    { shot_id: 1020, shot_order: 10, fired_at: '2026-12-02T15:10:16.000Z', elapsed_ms: 15510, mouse_x: 1279, mouse_y: 799, is_hit: true, points: 8, scoring_zone: 'Inner', impact_x: -3.862, impact_y: 1.298, impact_z: -17.366 },
  ],
};

export const SAMPLE_SESSIONS: SessionDetail[] = [
  {
    session_id: 103,
    shooter_id: 2,
    shooter_name: 'Shooter_01',
    scenario_name: 'ShootingRange',
    started_at: '2026-12-07T14:22:13.000Z',
    ended_at: '2026-12-07T14:22:28.900Z',
    duration_seconds: 16,
    completion_reason: 'MaxShotsReached',
    total_score: 82,
    shot_count: 10,
    hit_count: 10,
    miss_count: 0,
    accuracy_percentage: 100.0,
    created_at: '2026-12-07T14:22:29.000Z',
    sum_of_shot_points: 82,
    score_consistent: true,
    consistency_status: 'MATCH',
  },
  {
    session_id: 102,
    shooter_id: 2,
    shooter_name: 'Shooter_01',
    scenario_name: 'ShootingRange',
    started_at: '2026-12-07T13:45:08.000Z',
    ended_at: '2026-12-07T13:45:23.400Z',
    duration_seconds: 15,
    completion_reason: 'MaxShotsReached',
    total_score: 70,
    shot_count: 10,
    hit_count: 9,
    miss_count: 1,
    accuracy_percentage: 90.0,
    created_at: '2026-12-07T13:45:24.000Z',
    sum_of_shot_points: 70,
    score_consistent: true,
    consistency_status: 'MATCH',
  },
  {
    session_id: 101,
    shooter_id: 2,
    shooter_name: 'Shooter_01',
    scenario_name: 'ShootingRange',
    started_at: '2026-12-02T15:10:00.000Z',
    ended_at: '2026-12-02T15:10:16.000Z',
    duration_seconds: 16,
    completion_reason: 'MaxShotsReached',
    total_score: 74,
    shot_count: 10,
    hit_count: 9,
    miss_count: 1,
    accuracy_percentage: 90.0,
    created_at: '2026-12-02T15:10:17.000Z',
    sum_of_shot_points: 74,
    score_consistent: true,
    consistency_status: 'MATCH',
  },
];

function filterSampleSessions(filters: DashboardFilters): SessionDetail[] {
  return SAMPLE_SESSIONS.filter((s) => {
    if (filters.shooterId !== null && s.shooter_id !== filters.shooterId) return false;
    const day = s.started_at.slice(0, 10);
    if (filters.fromDate && day < filters.fromDate) return false;
    if (filters.toDate && day > filters.toDate) return false;
    return true;
  });
}

export function getSampleSummary(filters: DashboardFilters): DashboardSummary {
  const sessions = filterSampleSessions(filters);
  const allShots = sessions.flatMap((s) => SAMPLE_SHOTS_BY_SESSION[s.session_id] ?? []);

  const totalSessions = sessions.length;
  const totalShots = allShots.length;
  const totalHits = allShots.filter((sh) => sh.is_hit).length;
  const bullseye = allShots.filter((sh) => sh.is_hit && sh.points === 10).length;
  const inner = allShots.filter((sh) => sh.is_hit && sh.points === 8).length;
  const middle = allShots.filter((sh) => sh.is_hit && sh.points === 6).length;
  const outer = allShots.filter((sh) => sh.is_hit && sh.points === 4).length;
  const outsideHit = allShots.filter((sh) => sh.is_hit && sh.points === 0).length;
  const miss = allShots.filter((sh) => !sh.is_hit).length;

  const avgScore =
    totalSessions > 0
      ? Number((sessions.reduce((acc, s) => acc + s.total_score, 0) / totalSessions).toFixed(2))
      : 0;
  const bestScore = totalSessions > 0 ? Math.max(...sessions.map((s) => s.total_score)) : 0;
  const avgDuration =
    totalSessions > 0
      ? Number((sessions.reduce((acc, s) => acc + s.duration_seconds, 0) / totalSessions).toFixed(2))
      : 0;

  const reasonMap = new Map<string, number>();
  for (const s of sessions) {
    const r = s.completion_reason || 'Unknown';
    reasonMap.set(r, (reasonMap.get(r) ?? 0) + 1);
  }

  return {
    total_sessions: totalSessions,
    total_shots: totalShots,
    average_score: avgScore,
    best_score: bestScore,
    overall_accuracy_percentage:
      totalShots > 0 ? Number(((totalHits * 100) / totalShots).toFixed(2)) : 0,
    total_bullseyes: bullseye,
    bullseye_percentage:
      totalShots > 0 ? Number(((bullseye * 100) / totalShots).toFixed(2)) : 0,
    average_session_duration_seconds: avgDuration,
    total_shooters: new Set(sessions.map((s) => s.shooter_id)).size,
    shot_distribution: {
      bullseye,
      inner,
      middle,
      outer,
      outside_hit: outsideHit,
      miss,
    },
    completion_distribution: Array.from(reasonMap.entries()).map(([completion_reason, count]) => ({
      completion_reason,
      count,
    })),
  };
}

export function getSampleTrends(filters: DashboardFilters): DashboardTrendPoint[] {
  const sessions = filterSampleSessions(filters);
  const byDate = new Map<string, SessionDetail[]>();

  for (const s of sessions) {
    const day = s.started_at.slice(0, 10);
    const list = byDate.get(day) ?? [];
    list.push(s);
    byDate.set(day, list);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([session_date, daySessions]) => {
      const dayShots = daySessions.flatMap((s) => SAMPLE_SHOTS_BY_SESSION[s.session_id] ?? []);
      const hits = dayShots.filter((sh) => sh.is_hit).length;
      const avg = daySessions.reduce((acc, s) => acc + s.total_score, 0) / daySessions.length;
      const best = Math.max(...daySessions.map((s) => s.total_score));
      return {
        session_date,
        number_of_sessions: daySessions.length,
        average_score: Number(avg.toFixed(2)),
        best_score: best,
        accuracy_percentage:
          dayShots.length > 0 ? Number(((hits * 100) / dayShots.length).toFixed(2)) : 0,
        total_shots: dayShots.length,
      };
    });
}

export function getSampleSessions(
  filters: DashboardFilters,
  page: number,
  pageSize: number
): PaginatedSessionsResponse {
  const filtered = filterSampleSessions(filters);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);
  return {
    items,
    page,
    page_size: pageSize,
    total_records: filtered.length,
    total_pages: filtered.length > 0 ? Math.ceil(filtered.length / pageSize) : 0,
  };
}

export function getSampleSessionDetail(sessionId: number): SessionDetail | null {
  return SAMPLE_SESSIONS.find((s) => s.session_id === sessionId) ?? null;
}

export function getSampleSessionShots(sessionId: number): ShotDetailItem[] {
  return SAMPLE_SHOTS_BY_SESSION[sessionId] ?? [];
}
