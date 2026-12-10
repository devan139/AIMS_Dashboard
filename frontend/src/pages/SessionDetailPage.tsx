import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Crosshair,
  Percent,
  ShieldAlert,
  Target,
  User,
} from 'lucide-react';
import { apiClient } from '../api/client';
import { StatCard } from '../components/StatCard';
import {
  CompletionBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  ZoneBadge,
} from '../components/StateViews';
import { useDashboard } from '../context/DashboardContext';
import type { SessionDetail, ShotDetailItem } from '../types/api';
import { formatCoord, formatDateTime, formatDuration } from '../utils/format';

export function SessionDetailPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const numericId = Number(sessionId);
  const { refreshTick, setIsRefreshing, markUpdated } = useDashboard();

  const [session, setSession] = useState<SessionDetail | null>(null);
  const [shots, setShots] = useState<ShotDetailItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(
    async (signal?: AbortSignal) => {
      if (!Number.isInteger(numericId) || numericId <= 0) {
        setError('Invalid session ID.');
        setLoading(false);
        return;
      }

      setIsRefreshing(true);
      try {
        const [detailRes, shotsRes] = await Promise.all([
          apiClient.getSessionDetail(numericId, signal),
          apiClient.getSessionShots(numericId, signal),
        ]);
        setSession(detailRes);
        setShots(shotsRes);
        setError(null);
        markUpdated();
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load session detail.');
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [markUpdated, numericId, setIsRefreshing]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadDetail(controller.signal);
    return () => controller.abort();
  }, [loadDetail, refreshTick]);

  if (loading && !session) {
    return <LoadingState message="Loading session details..." />;
  }

  if (error && !session) {
    return (
      <div className="space-y-4">
        <Link
          to="/sessions"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-lime-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sessions
        </Link>
        <ErrorBanner message={error} onRetry={() => void loadDetail()} />
      </div>
    );
  }

  if (!session) {
    return <EmptyState title="Session not found" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/sessions"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111822] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sessions
        </Link>

        <div className="flex items-center gap-2">
          <CompletionBadge reason={session.completion_reason} />
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium ${
              session.score_consistent
                ? 'border-lime-400/30 bg-lime-400/10 text-lime-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            {session.score_consistent ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            Score Consistency: {session.consistency_status} ({session.sum_of_shot_points} / {session.total_score})
          </span>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={() => void loadDetail()} />}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Score"
          value={session.total_score}
          sublabel={`Sum of shot points: ${session.sum_of_shot_points}`}
          icon={Target}
          accent
        />
        <StatCard
          label="Accuracy"
          value={`${session.accuracy_percentage.toFixed(1)}%`}
          sublabel={`${session.hit_count} hits / ${session.miss_count} misses`}
          icon={Percent}
          accent
        />
        <StatCard
          label="Shots Recorded"
          value={session.shot_count}
          sublabel={`${shots.length} rows in shots table`}
          icon={Crosshair}
        />
        <StatCard
          label="Shooter & Scenario"
          value={session.shooter_name}
          sublabel={session.scenario_name}
          icon={User}
        />
        <StatCard
          label="Duration"
          value={formatDuration(session.duration_seconds)}
          sublabel={`Start: ${formatDateTime(session.started_at)}`}
          icon={Clock}
        />
      </section>

      <section className="rounded-xl border border-slate-800/90 bg-[#111822] p-4 text-xs text-slate-300">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div>
            <span className="text-slate-400">Session ID: </span>
            <span className="tabular-nums font-semibold text-slate-100">#{session.session_id}</span>
          </div>
          <div>
            <span className="text-slate-400">Started (UTC/Local): </span>
            <span className="tabular-nums">{formatDateTime(session.started_at)}</span>
          </div>
          <div>
            <span className="text-slate-400">Ended: </span>
            <span className="tabular-nums">{formatDateTime(session.ended_at)}</span>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#111822] shadow-sm">
        <div className="border-b border-slate-800/80 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-100">Individual Shot Breakdown</h2>
          <p className="text-xs text-slate-400">
            Ordered by shot_order · Outside Hit indicates is_hit=true with 0 points · Misses preserve Unavailable impact coordinates
          </p>
        </div>

        {shots.length === 0 ? (
          <EmptyState
            title="No shots recorded for this session"
            description="This session completed with zero shot rows."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#0e141d] text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Shot #</th>
                  <th className="px-4 py-3 font-medium">Fired Time</th>
                  <th className="px-4 py-3 font-medium">Elapsed (ms)</th>
                  <th className="px-4 py-3 font-medium">Result</th>
                  <th className="px-4 py-3 font-medium">Points</th>
                  <th className="px-4 py-3 font-medium">Mouse Screen (X, Y)</th>
                  <th className="px-4 py-3 font-medium">World Impact (X, Y, Z)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {shots.map((shot) => {
                  const hasImpact =
                    shot.impact_x !== null &&
                    shot.impact_y !== null &&
                    shot.impact_z !== null;

                  return (
                    <tr key={shot.shot_id} className="text-slate-200 hover:bg-slate-800/30">
                      <td className="tabular-nums px-4 py-2.5 font-semibold text-slate-100">
                        #{shot.shot_order}
                      </td>
                      <td className="tabular-nums px-4 py-2.5 text-slate-300">
                        {formatDateTime(shot.fired_at)}
                      </td>
                      <td className="tabular-nums px-4 py-2.5 text-slate-300">
                        {shot.elapsed_ms} ms
                      </td>
                      <td className="px-4 py-2.5">
                        <ZoneBadge
                          isHit={shot.is_hit}
                          points={shot.points}
                          zone={shot.scoring_zone}
                        />
                      </td>
                      <td className="tabular-nums px-4 py-2.5 font-semibold text-slate-100">
                        +{shot.points}
                      </td>
                      <td className="tabular-nums px-4 py-2.5 text-slate-300">
                        ({shot.mouse_x.toFixed(1)}, {shot.mouse_y.toFixed(1)})
                      </td>
                      <td className="tabular-nums px-4 py-2.5 text-slate-300">
                        {hasImpact ? (
                          <span>
                            ({formatCoord(shot.impact_x)}, {formatCoord(shot.impact_y)},{' '}
                            {formatCoord(shot.impact_z)})
                          </span>
                        ) : (
                          <span className="italic text-slate-500">Unavailable</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
