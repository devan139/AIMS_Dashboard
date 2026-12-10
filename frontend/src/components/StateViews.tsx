import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading telemetry...' }: { message?: string }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-xl border border-slate-800/80 bg-[#111822] p-8 text-slate-400">
      <Loader2 className="h-6 w-6 animate-spin text-lime-400" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 p-4 text-rose-200 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
        <div>
          <p className="text-sm font-semibold text-rose-100">Unable to load data</p>
          <p className="text-xs text-rose-300/90">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="self-start rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-100 transition hover:bg-rose-500/20 sm:self-auto"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title = 'No matching records',
  description = 'Adjust the shooter or date filters to view recorded shooting sessions.',
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-xl border border-slate-800/80 bg-[#111822] p-8 text-center">
      <Inbox className="h-7 w-7 text-slate-500" />
      <p className="text-sm font-semibold text-slate-200">{title}</p>
      <p className="max-w-md text-xs text-slate-400">{description}</p>
    </div>
  );
}

export function ZoneBadge({
  isHit,
  points,
  zone,
}: {
  isHit: boolean;
  points: number;
  zone: string;
}) {
  if (!isHit) {
    return (
      <span className="inline-flex items-center rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-300">
        Miss
      </span>
    );
  }
  if (points === 0) {
    return (
      <span className="inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-300">
        Outside Hit
      </span>
    );
  }
  if (points === 10) {
    return (
      <span className="inline-flex items-center rounded-md border border-lime-400/40 bg-lime-400/15 px-2 py-0.5 text-xs font-semibold text-lime-300">
        {zone}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-300">
      {zone}
    </span>
  );
}

export function CompletionBadge({ reason }: { reason: string | null }) {
  const label = reason || 'Unknown';
  const styles =
    label === 'MaxShotsReached'
      ? 'border-lime-400/30 bg-lime-400/10 text-lime-300'
      : label === 'TimeExpired'
        ? 'border-sky-400/30 bg-sky-400/10 text-sky-300'
        : 'border-amber-400/30 bg-amber-400/10 text-amber-300';
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${styles}`}>
      {label}
    </span>
  );
}
