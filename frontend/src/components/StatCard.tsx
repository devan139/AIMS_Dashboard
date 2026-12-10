import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accent?: boolean;
}

export function StatCard({ label, value, sublabel, icon: Icon, accent = false }: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#111822] p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</span>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
            accent
              ? 'border-lime-400/30 bg-lime-400/10 text-lime-400'
              : 'border-slate-800 bg-[#161f2c] text-slate-400'
          }`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span
          className={`tabular-nums text-2xl font-semibold tracking-tight ${
            accent ? 'text-lime-400' : 'text-slate-100'
          }`}
        >
          {value}
        </span>
      </div>
      {sublabel && <p className="mt-1 text-xs text-slate-400">{sublabel}</p>}
    </div>
  );
}
