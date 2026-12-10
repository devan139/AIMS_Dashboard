import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CompletionDistributionItem,
  DashboardTrendPoint,
  ShotDistribution,
} from '../types/api';
import { formatShortDate } from '../utils/format';

const TOOLTIP_STYLE = {
  backgroundColor: '#0e141d',
  border: '1px solid #1e293b',
  borderRadius: '8px',
  color: '#f1f5f9',
  fontSize: '12px',
};

const AXIS_TICK = { fill: '#94a3b8', fontSize: 11 };

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#111822] p-4 shadow-sm">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>
      <div className="h-64 w-full">{children}</div>
    </div>
  );
}

export function ScoreTrendChart({
  data,
  showBest = false,
}: {
  data: DashboardTrendPoint[];
  showBest?: boolean;
}) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatShortDate(d.session_date),
  }));

  return (
    <ChartCard
      title="Score Trend Over Time"
      subtitle={showBest ? 'Daily average and best session scores' : 'Daily average session score'}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formatted} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} domain={[0, 100]} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          {showBest && <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />}
          <Line
            type="monotone"
            dataKey="average_score"
            name="Avg Score"
            stroke="#84cc16"
            strokeWidth={2}
            dot={{ r: 3, fill: '#84cc16' }}
            activeDot={{ r: 5 }}
          />
          {showBest && (
            <Line
              type="monotone"
              dataKey="best_score"
              name="Best Score"
              stroke="#38bdf8"
              strokeWidth={2}
              dot={{ r: 3, fill: '#38bdf8' }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function AccuracyTrendChart({ data }: { data: DashboardTrendPoint[] }) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatShortDate(d.session_date),
  }));

  return (
    <ChartCard title="Accuracy Trend Over Time" subtitle="Daily hit percentage across all shots">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formatted} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <YAxis
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
            unit="%"
          />
          <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => `${v}%`} />
          <Line
            type="monotone"
            dataKey="accuracy_percentage"
            name="Accuracy"
            stroke="#22c55e"
            strokeWidth={2}
            dot={{ r: 3, fill: '#22c55e' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ShotDistributionChart({ distribution }: { distribution: ShotDistribution }) {
  const rows = [
    { zone: 'Bullseye (10)', count: distribution.bullseye, color: '#84cc16' },
    { zone: 'Inner (8)', count: distribution.inner, color: '#22c55e' },
    { zone: 'Middle (6)', count: distribution.middle, color: '#14b8a6' },
    { zone: 'Outer (4)', count: distribution.outer, color: '#38bdf8' },
    { zone: 'Outside Hit (0)', count: distribution.outside_hit, color: '#f59e0b' },
    { zone: 'Miss', count: distribution.miss, color: '#f43f5e' },
  ];

  return (
    <ChartCard
      title="Shot Distribution"
      subtitle="Zone counts (Outside Hit is is_hit=1, points=0)"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="zone"
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            interval={0}
          />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Bar dataKey="count" name="Shots" radius={[4, 4, 0, 0]}>
            {rows.map((entry) => (
              <Cell key={entry.zone} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function CompletionDistributionChart({
  items,
}: {
  items: CompletionDistributionItem[];
}) {
  const palette = ['#84cc16', '#38bdf8', '#f59e0b', '#94a3b8'];

  return (
    <ChartCard title="Session Completion Distribution" subtitle="Sessions grouped by end reason">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="completion_reason"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Bar dataKey="count" name="Sessions" radius={[4, 4, 0, 0]}>
            {items.map((entry, idx) => (
              <Cell key={entry.completion_reason} fill={palette[idx % palette.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
