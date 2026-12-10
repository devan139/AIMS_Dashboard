import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accent?: boolean;
  compact?: boolean;
}

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = false,
  compact = false,
}: StatCardProps) {
  return (
    <div
      className={`rounded-xl border border-slate-800/90 bg-[#111822] shadow-sm ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <span
          className={`flex shrink-0 items-center justify-center rounded-lg border ${
            compact ? 'h-6 w-6' : 'h-8 w-8'
          } ${
            accent
              ? 'border-lime-400/30 bg-lime-400/10 text-lime-400'
              : 'border-slate-800 bg-[#161f2c] text-slate-400'
          }`}
        >
          <Icon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        </span>
      </div>
      <div className={`${compact ? 'mt-1.5' : 'mt-3'} flex items-baseline gap-2`}>
        <span
          className={`tabular-nums font-semibold tracking-tight ${
            compact ? 'text-xl' : 'text-2xl'
          } ${accent ? 'text-lime-400' : 'text-slate-100'}`}
        >
          {value}
        </span>
      </div>
      {sublabel && (
        <p className="mt-0.5 truncate text-[11px] text-slate-400">{sublabel}</p>
      )}
    </div>
  );
}
