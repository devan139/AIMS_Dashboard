import { useCallback, useEffect, useState } from 'react';
import { Award, Clock, Flame, Percent, Target, Users } from 'lucide-react';
import { apiClient } from '../api/client';
import {
  AccuracyTrendChart,
  CompletionDistributionChart,
  ScoreTrendChart,
  ShotDistributionChart,
} from '../components/Charts';
import { StatCard } from '../components/StatCard';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StateViews';
import { useDashboard } from '../context/DashboardContext';
import type { DashboardSummary, DashboardTrendPoint } from '../types/api';
import { formatDuration } from '../utils/format';

export function PerformancePage() {
  const { filters, refreshTick, setIsRefreshing, markUpdated } = useDashboard();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trends, setTrends] = useState<DashboardTrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      setIsRefreshing(true);
      try {
        const [summaryRes, trendsRes] = await Promise.all([
          apiClient.getDashboardSummary(filters, signal),
          apiClient.getDashboardTrends(filters, signal),
        ]);
        setSummary(summaryRes);
        setTrends(trendsRes);
        setError(null);
        markUpdated();
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load performance analytics.');
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [filters, markUpdated, setIsRefreshing]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData, refreshTick]);

  if (loading && !summary) {
    return <LoadingState message="Loading performance analytics..." />;
  }

  if (error && !summary) {
    return <ErrorBanner message={error} onRetry={() => void loadData()} />;
  }

  if (!summary || summary.total_sessions === 0) {
    return (
      <div className="space-y-4">
        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}
        <EmptyState
          title="No performance data for current filters"
          description="Select another shooter or expand the date range to inspect performance trends."
        />
      </div>
    );
  }

  const totalShots = summary.total_shots || 1;
  const zoneRows = [
    { label: 'Bullseye', points: 10, count: summary.shot_distribution.bullseye, note: 'Center zone hit' },
    { label: 'Inner', points: 8, count: summary.shot_distribution.inner, note: 'Inner ring hit' },
    { label: 'Middle', points: 6, count: summary.shot_distribution.middle, note: 'Middle ring hit' },
    { label: 'Outer', points: 4, count: summary.shot_distribution.outer, note: 'Outer ring hit' },
    { label: 'Outside Hit', points: 0, count: summary.shot_distribution.outside_hit, note: 'Target collider hit (is_hit=true, points=0)' },
    { label: 'Miss', points: 0, count: summary.shot_distribution.miss, note: 'Off-target shot (is_hit=false)' },
  ];

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Accuracy Percentage"
          value={`${summary.overall_accuracy_percentage.toFixed(2)}%`}
          sublabel={`${summary.total_shots - summary.shot_distribution.miss} hits out of ${summary.total_shots} shots`}
          icon={Percent}
          accent
        />
        <StatCard
          label="Bullseye Percentage"
          value={`${summary.bullseye_percentage.toFixed(2)}%`}
          sublabel={`${summary.total_bullseyes} bullseye shots`}
          icon={Flame}
          accent
        />
        <StatCard
          label="Average vs Best Score"
          value={`${summary.average_score.toFixed(1)} / ${summary.best_score}`}
          sublabel="Mean score / Peak session score"
          icon={Award}
        />
        <StatCard
          label="Average Duration"
          value={formatDuration(summary.average_session_duration_seconds)}
          sublabel="Mean session length"
          icon={Clock}
        />
        <StatCard
          label="Total Sessions"
          value={summary.total_sessions}
          sublabel="Filtered session count"
          icon={Target}
        />
        <StatCard
          label="Active Shooters"
          value={summary.total_shooters}
          sublabel="Shooters in current scope"
          icon={Users}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ScoreTrendChart data={trends} showBest />
        <AccuracyTrendChart data={trends} />
        <ShotDistributionChart distribution={summary.shot_distribution} />
        <CompletionDistributionChart items={summary.completion_distribution} />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800/90 bg-[#111822] p-4">
          <h2 className="text-sm font-semibold text-slate-100">Shot Zone Breakdown</h2>
          <p className="mb-3 text-xs text-slate-400">
            Exact counts and share of total recorded shots
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-medium">Zone</th>
                  <th className="py-2 pr-3 font-medium">Pts</th>
                  <th className="py-2 pr-3 font-medium">Count</th>
                  <th className="py-2 pr-3 font-medium">Share</th>
                  <th className="py-2 font-medium">Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {zoneRows.map((row) => (
                  <tr key={row.label} className="text-slate-200">
                    <td className="py-2 pr-3 font-medium">{row.label}</td>
                    <td className="tabular-nums py-2 pr-3 text-slate-300">{row.points}</td>
                    <td className="tabular-nums py-2 pr-3 font-semibold">{row.count}</td>
                    <td className="tabular-nums py-2 pr-3 text-slate-300">
                      {((row.count * 100) / totalShots).toFixed(1)}%
                    </td>
                    <td className="py-2 text-slate-400">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#111822] p-4">
          <h2 className="text-sm font-semibold text-slate-100">Completion Reasons</h2>
          <p className="mb-3 text-xs text-slate-400">
            How recorded sessions concluded
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-medium">Reason</th>
                  <th className="py-2 pr-3 font-medium">Sessions</th>
                  <th className="py-2 font-medium">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {summary.completion_distribution.map((item) => (
                  <tr key={item.completion_reason} className="text-slate-200">
                    <td className="py-2 pr-3 font-medium">{item.completion_reason}</td>
                    <td className="tabular-nums py-2 pr-3 font-semibold">{item.count}</td>
                    <td className="tabular-nums py-2 text-slate-300">
                      {((item.count * 100) / summary.total_sessions).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
