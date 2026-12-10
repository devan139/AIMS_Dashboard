import { useCallback, useEffect, useState } from 'react';
import { Award, Crosshair, Flame, Layers, Percent, Target } from 'lucide-react';
import { apiClient } from '../api/client';
import {
  AccuracyTrendChart,
  CompletionDistributionChart,
  ScoreTrendChart,
  ShotDistributionChart,
} from '../components/Charts';
import { ShotImpactBoard } from '../components/ShotImpactBoard';
import { StatCard } from '../components/StatCard';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StateViews';
import { useDashboard } from '../context/DashboardContext';
import type { DashboardSummary, DashboardTrendPoint } from '../types/api';
import { formatDuration } from '../utils/format';

export function OverviewPage() {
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
        setError(err instanceof Error ? err.message : 'Failed to load overview metrics.');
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
    return <LoadingState message="Loading shooting overview..." />;
  }

  if (error && !summary) {
    return <ErrorBanner message={error} onRetry={() => void loadData()} />;
  }

  if (!summary || summary.total_sessions === 0) {
    return (
      <div className="space-y-4">
        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}
        <EmptyState
          title="No sessions match the current filters"
          description="Try clearing the shooter or date range filters to view overall range telemetry."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Sessions"
          value={summary.total_sessions}
          sublabel={`${summary.total_shooters} shooter(s) · Avg ${formatDuration(summary.average_session_duration_seconds)}`}
          icon={Layers}
        />
        <StatCard
          label="Total Shots"
          value={summary.total_shots}
          sublabel={`${summary.shot_distribution.miss} miss(es) · ${summary.shot_distribution.outside_hit} outside hit(s)`}
          icon={Crosshair}
        />
        <StatCard
          label="Average Score"
          value={summary.average_score.toFixed(2)}
          sublabel="Points per session"
          icon={Target}
        />
        <StatCard
          label="Best Score"
          value={summary.best_score}
          sublabel="Highest recorded session"
          icon={Award}
          accent
        />
        <StatCard
          label="Accuracy"
          value={`${summary.overall_accuracy_percentage.toFixed(1)}%`}
          sublabel="Hits (including outside hits) / total shots"
          icon={Percent}
          accent
        />
        <StatCard
          label="Bullseyes"
          value={summary.total_bullseyes}
          sublabel={`${summary.bullseye_percentage.toFixed(1)}% of all shots`}
          icon={Flame}
          accent
        />
      </section>

      <ShotImpactBoard />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ScoreTrendChart data={trends} />
        <AccuracyTrendChart data={trends} />
        <ShotDistributionChart distribution={summary.shot_distribution} />
        <CompletionDistributionChart items={summary.completion_distribution} />
      </section>
    </div>
  );
}
