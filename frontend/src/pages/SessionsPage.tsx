import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { apiClient } from '../api/client';
import {
  CompletionBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
} from '../components/StateViews';
import { useDashboard } from '../context/DashboardContext';
import type { PaginatedSessionsResponse } from '../types/api';
import { formatDateTime, formatDuration } from '../utils/format';

const PAGE_SIZE = 20;

export function SessionsPage() {
  const navigate = useNavigate();
  const { filters, refreshTick, setIsRefreshing, markUpdated } = useDashboard();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedSessionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [filters.shooterId, filters.fromDate, filters.toDate]);

  const loadSessions = useCallback(
    async (signal?: AbortSignal) => {
      setIsRefreshing(true);
      try {
        const res = await apiClient.getSessions(filters, page, PAGE_SIZE, signal);
        setData(res);
        setError(null);
        markUpdated();
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load sessions.');
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [filters, markUpdated, page, setIsRefreshing]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadSessions(controller.signal);
    return () => controller.abort();
  }, [loadSessions, refreshTick]);

  if (loading && !data) {
    return <LoadingState message="Loading session history..." />;
  }

  if (error && !data) {
    return <ErrorBanner message={error} onRetry={() => void loadSessions()} />;
  }

  if (!data || data.items.length === 0) {
    return (
      <div className="space-y-4">
        {error && <ErrorBanner message={error} onRetry={() => void loadSessions()} />}
        <EmptyState
          title="No sessions found"
          description="No recorded sessions match the active shooter or date filters."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error} onRetry={() => void loadSessions()} />}

      <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#111822] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#0e141d] text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Shooter</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Scenario</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Shots</th>
                <th className="px-4 py-3 font-medium">Hits</th>
                <th className="px-4 py-3 font-medium">Misses</th>
                <th className="px-4 py-3 font-medium">Accuracy</th>
                <th className="px-4 py-3 font-medium">Duration</th>
                <th className="px-4 py-3 font-medium">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.items.map((session) => (
                <tr
                  key={session.session_id}
                  onClick={() => navigate(`/sessions/${session.session_id}`)}
                  className="cursor-pointer text-slate-200 transition hover:bg-slate-800/40"
                >
                  <td className="tabular-nums px-4 py-3 font-semibold text-lime-400">
                    #{session.session_id}
                  </td>
                  <td className="px-4 py-3 font-medium">{session.shooter_name}</td>
                  <td className="tabular-nums px-4 py-3 text-slate-300">
                    {formatDateTime(session.started_at)}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{session.scenario_name}</td>
                  <td className="tabular-nums px-4 py-3 font-semibold text-slate-100">
                    {session.total_score}
                  </td>
                  <td className="tabular-nums px-4 py-3 text-slate-300">{session.shot_count}</td>
                  <td className="tabular-nums px-4 py-3 text-emerald-400">{session.hit_count}</td>
                  <td className="tabular-nums px-4 py-3 text-rose-400">{session.miss_count}</td>
                  <td className="tabular-nums px-4 py-3 font-medium text-slate-200">
                    {session.accuracy_percentage.toFixed(1)}%
                  </td>
                  <td className="tabular-nums px-4 py-3 text-slate-300">
                    {formatDuration(session.duration_seconds)}
                  </td>
                  <td className="px-4 py-3">
                    <CompletionBadge reason={session.completion_reason} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 bg-[#0e141d] px-4 py-3 text-xs text-slate-400">
          <span className="tabular-nums">
            Page {data.page} of {Math.max(1, data.total_pages)} · {data.total_records} total session(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#111822] px-2.5 py-1.5 text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={page >= data.total_pages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#111822] px-2.5 py-1.5 text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
