import { useCallback, useEffect, useMemo, useState } from 'react';
import { Crosshair, Target } from 'lucide-react';
import { apiClient } from '../api/client';
import {
  projectWorldImpactToTarget2D,
  TARGET_CALIBRATION,
  type ProjectedTargetPoint,
} from '../config/targetCalibration';
import { useDashboard } from '../context/DashboardContext';
import type { SessionDetail, SessionSummaryItem, ShotDetailItem } from '../types/api';
import { formatCoord, formatDateTime } from '../utils/format';
import { EmptyState, ErrorBanner, LoadingState, ZoneBadge } from './StateViews';

const SVG_SIZE = 340;
const SVG_CENTER = SVG_SIZE / 2;
const OUTER_RING_PX = 116;
const MAX_CLAMP_RADIUS = 1.38;

interface PlottedShot {
  shot: ShotDetailItem;
  projected: ProjectedTargetPoint;
  svgX: number;
  svgY: number;
  clamped: boolean;
}

function getMarkerColor(shot: ShotDetailItem): string {
  if (!shot.is_hit) return '#f43f5e';
  if (shot.points === 10) return '#84cc16';
  if (shot.points === 8) return '#22c55e';
  if (shot.points === 6) return '#14b8a6';
  if (shot.points === 4) return '#38bdf8';
  return '#f59e0b';
}

export function ShotImpactBoard() {
  const { filters, refreshTick } = useDashboard();
  const [sessions, setSessions] = useState<SessionSummaryItem[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [sessionDetail, setSessionDetail] = useState<SessionDetail | null>(null);
  const [shots, setShots] = useState<ShotDetailItem[]>([]);
  const [hoveredShot, setHoveredShot] = useState<PlottedShot | null>(null);

  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingShots, setLoadingShots] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSessionList = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const res = await apiClient.getSessions(filters, 1, 50, signal);
        setSessions(res.items);
        setSelectedSessionId((prev) => {
          if (prev !== null && res.items.some((s) => s.session_id === prev)) {
            return prev;
          }
          return res.items.length > 0 ? res.items[0].session_id : null;
        });
        setError(null);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load sessions for impact board.');
      } finally {
        setLoadingSessions(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadSessionList(controller.signal);
    return () => controller.abort();
  }, [loadSessionList, refreshTick]);

  const loadSelectedSession = useCallback(
    async (sessionId: number, signal?: AbortSignal) => {
      setLoadingShots(true);
      try {
        const [detailRes, shotsRes] = await Promise.all([
          apiClient.getSessionDetail(sessionId, signal),
          apiClient.getSessionShots(sessionId, signal),
        ]);
        setSessionDetail(detailRes);
        setShots(shotsRes);
        setHoveredShot(null);
        setError(null);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load session shot impacts.');
      } finally {
        setLoadingShots(false);
      }
    },
    []
  );

  useEffect(() => {
    if (selectedSessionId === null) {
      setSessionDetail(null);
      setShots([]);
      return;
    }
    const controller = new AbortController();
    void loadSelectedSession(selectedSessionId, controller.signal);
    return () => controller.abort();
  }, [loadSelectedSession, selectedSessionId, refreshTick]);

  const { plottedShots, unplottedMissCount, bullseyeCount } = useMemo(() => {
    const plotted: PlottedShot[] = [];
    let unplottedMisses = 0;
    let bullseyes = 0;

    for (const shot of shots) {
      if (shot.is_hit && shot.points === 10) {
        bullseyes++;
      }

      const projected = projectWorldImpactToTarget2D(
        shot.impact_x,
        shot.impact_y,
        shot.impact_z
      );

      if (!projected) {
        if (!shot.is_hit) {
          unplottedMisses++;
        }
        continue;
      }

      let u = projected.u;
      let v = projected.v;
      let clamped = false;
      if (projected.normalizedRadius > MAX_CLAMP_RADIUS) {
        const scale = MAX_CLAMP_RADIUS / projected.normalizedRadius;
        u *= scale;
        v *= scale;
        clamped = true;
      }

      plotted.push({
        shot,
        projected,
        svgX: SVG_CENTER + u * OUTER_RING_PX,
        svgY: SVG_CENTER - v * OUTER_RING_PX,
        clamped,
      });
    }

    return {
      plottedShots: plotted,
      unplottedMissCount: unplottedMisses,
      bullseyeCount: bullseyes,
    };
  }, [shots]);

  if (loadingSessions && sessions.length === 0) {
    return <LoadingState message="Loading shot impact board..." />;
  }

  if (error && sessions.length === 0) {
    return <ErrorBanner message={error} onRetry={() => void loadSessionList()} />;
  }

  if (sessions.length === 0) {
    return (
      <EmptyState
        title="No sessions available for Shot Impact Board"
        description="Complete a shooting session or clear filters to inspect target impacts."
      />
    );
  }

  const rings = [
    { label: 'Outer (4)', r: TARGET_CALIBRATION.rings.outer * OUTER_RING_PX, fill: '#16202e', stroke: '#334155' },
    { label: 'Middle (6)', r: TARGET_CALIBRATION.rings.middle * OUTER_RING_PX, fill: '#172536', stroke: '#3b4f68' },
    { label: 'Inner (8)', r: TARGET_CALIBRATION.rings.inner * OUTER_RING_PX, fill: '#182b3e', stroke: '#475f7c' },
    { label: 'Bullseye (10)', r: TARGET_CALIBRATION.rings.bullseye * OUTER_RING_PX, fill: '#223823', stroke: '#84cc16' },
  ];

  const legendItems = [
    { label: 'Bullseye (10)', color: '#84cc16' },
    { label: 'Inner (8)', color: '#22c55e' },
    { label: 'Middle (6)', color: '#14b8a6' },
    { label: 'Outer (4)', color: '#38bdf8' },
    { label: 'Outside Hit (0)', color: '#f59e0b' },
    { label: 'Miss (unplotted)', color: '#f43f5e' },
  ];

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#111822] p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-lime-400/30 bg-lime-400/10 text-lime-400">
            <Target className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Actual Shot Impact Board</h2>
            <p className="text-xs text-slate-400">
              2D target projection from Unity world impact coordinates (YZ plane, radius 0.40m)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="impact-session-select" className="text-xs text-slate-400">
            Session:
          </label>
          <select
            id="impact-session-select"
            value={selectedSessionId ?? ''}
            onChange={(e) => setSelectedSessionId(Number(e.target.value))}
            className="rounded-lg border border-slate-800 bg-[#0e141d] px-3 py-1.5 text-xs text-slate-100 focus:border-lime-400/50 focus:outline-none"
          >
            {sessions.map((s) => (
              <option key={s.session_id} value={s.session_id}>
                #{s.session_id} · {s.shooter_name} · {s.total_score} pts ({s.accuracy_percentage.toFixed(0)}%)
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* SVG Target */}
        <div className="flex flex-col items-center lg:col-span-6">
          <div className="w-full max-w-[360px] rounded-xl border border-slate-800/80 bg-[#0b0f14] p-3">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label="Circular shooting target with plotted shot impacts"
            >
              {/* Subtle background grid */}
              <line
                x1={SVG_CENTER}
                y1={14}
                x2={SVG_CENTER}
                y2={SVG_SIZE - 14}
                stroke="#1e293b"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1={14}
                y1={SVG_CENTER}
                x2={SVG_SIZE - 14}
                y2={SVG_CENTER}
                stroke="#1e293b"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* Concentric scoring rings */}
              {rings.map((ring) => (
                <circle
                  key={ring.label}
                  cx={SVG_CENTER}
                  cy={SVG_CENTER}
                  r={ring.r}
                  fill={ring.fill}
                  stroke={ring.stroke}
                  strokeWidth="1.25"
                />
              ))}

              {/* Center crosshair */}
              <line
                x1={SVG_CENTER - 6}
                y1={SVG_CENTER}
                x2={SVG_CENTER + 6}
                y2={SVG_CENTER}
                stroke="#a3e635"
                strokeWidth="1"
                opacity="0.7"
              />
              <line
                x1={SVG_CENTER}
                y1={SVG_CENTER - 6}
                x2={SVG_CENTER}
                y2={SVG_CENTER + 6}
                stroke="#a3e635"
                strokeWidth="1"
                opacity="0.7"
              />

              {/* Plotted shot markers */}
              {plottedShots.map((item) => {
                const color = getMarkerColor(item.shot);
                const isSelected = hoveredShot?.shot.shot_id === item.shot.shot_id;
                return (
                  <g
                    key={item.shot.shot_id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredShot(item)}
                    onClick={() => setHoveredShot(item)}
                  >
                    <circle
                      cx={item.svgX}
                      cy={item.svgY}
                      r={isSelected ? 7.5 : 5.5}
                      fill={color}
                      fillOpacity={0.9}
                      stroke="#0b0f14"
                      strokeWidth="1.5"
                    />
                    <text
                      x={item.svgX}
                      y={item.svgY - 8}
                      textAnchor="middle"
                      fontSize="9"
                      fill="#e2e8f0"
                      className="pointer-events-none font-medium"
                    >
                      {item.shot.shot_order}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-slate-300">
            {legendItems.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Session Summary & Shot Inspector */}
        <div className="space-y-4 lg:col-span-6">
          {loadingShots && !sessionDetail ? (
            <LoadingState message="Loading session shots..." />
          ) : sessionDetail ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-800 bg-[#0e141d] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Score</p>
                  <p className="tabular-nums mt-1 text-xl font-semibold text-lime-400">
                    {sessionDetail.total_score}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0e141d] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Shots</p>
                  <p className="tabular-nums mt-1 text-xl font-semibold text-slate-100">
                    {sessionDetail.shot_count}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0e141d] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Accuracy</p>
                  <p className="tabular-nums mt-1 text-xl font-semibold text-emerald-400">
                    {sessionDetail.accuracy_percentage.toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0e141d] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Hits / Misses</p>
                  <p className="tabular-nums mt-1 text-base font-semibold text-slate-100">
                    <span className="text-emerald-400">{sessionDetail.hit_count}</span>
                    {' / '}
                    <span className="text-rose-400">{sessionDetail.miss_count}</span>
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0e141d] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Bullseyes</p>
                  <p className="tabular-nums mt-1 text-base font-semibold text-lime-300">
                    {bullseyeCount}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0e141d] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Unplotted Misses
                  </p>
                  <p className="tabular-nums mt-1 text-base font-semibold text-rose-300">
                    {unplottedMissCount}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800/80 bg-[#0e141d] p-3 text-xs text-slate-300">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <span className="text-slate-400">Shooter: </span>
                    <span className="font-medium text-slate-100">{sessionDetail.shooter_name}</span>
                  </span>
                  <span className="tabular-nums text-slate-400">
                    {formatDateTime(sessionDetail.started_at)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Plotted {plottedShots.length} impact(s) with valid world coordinates.{' '}
                  {unplottedMissCount > 0
                    ? `${unplottedMissCount} miss(es) with NULL coordinates are excluded from plotting.`
                    : 'All shots in this session had recorded impact coordinates.'}
                </p>
              </div>

              {/* Selected/Hovered Shot Inspector */}
              <div className="rounded-lg border border-slate-800/80 bg-[#0e141d] p-3 text-xs">
                <div className="mb-1.5 flex items-center gap-1.5 text-slate-400">
                  <Crosshair className="h-3.5 w-3.5 text-lime-400" />
                  <span className="font-medium text-slate-200">Shot Marker Inspector</span>
                </div>
                {hoveredShot ? (
                  <div className="space-y-1.5 text-slate-300">
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums font-semibold text-slate-100">
                        Shot #{hoveredShot.shot.shot_order} ({hoveredShot.shot.elapsed_ms} ms)
                      </span>
                      <div className="flex items-center gap-2">
                        <ZoneBadge
                          isHit={hoveredShot.shot.is_hit}
                          points={hoveredShot.shot.points}
                          zone={hoveredShot.shot.scoring_zone}
                        />
                        <span className="tabular-nums font-semibold text-lime-400">
                          +{hoveredShot.shot.points} pts
                        </span>
                      </div>
                    </div>
                    <p className="tabular-nums text-[11px] text-slate-400">
                      World Impact: ({formatCoord(hoveredShot.shot.impact_x)},{' '}
                      {formatCoord(hoveredShot.shot.impact_y)},{' '}
                      {formatCoord(hoveredShot.shot.impact_z)}) · Normalized (u, v): (
                      {hoveredShot.projected.u.toFixed(3)}, {hoveredShot.projected.v.toFixed(3)}) · r=
                      {hoveredShot.projected.normalizedRadius.toFixed(3)}
                      {hoveredShot.clamped ? ' (clamped to board edge)' : ''}
                    </p>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Hover or click any numbered marker on the target to inspect its exact shot coordinates and zone.
                  </p>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
