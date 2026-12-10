import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Crosshair,
  ListChecks,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Activity },
  { to: '/performance', label: 'Performance', icon: BarChart3 },
  { to: '/sessions', label: 'Sessions', icon: ListChecks },
];

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'Overview';
  if (pathname.startsWith('/performance')) return 'Performance Analytics';
  if (pathname.startsWith('/sessions/')) return 'Session Detail';
  if (pathname.startsWith('/sessions')) return 'Session History';
  return 'AIMS Dashboard';
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    filters,
    setShooterId,
    setFromDate,
    setToDate,
    clearFilters,
    shooters,
    health,
    healthError,
    isSampleMode,
    isRefreshing,
    lastUpdated,
    triggerRefresh,
  } = useDashboard();

  const hasFilters = filters.shooterId !== null;
  const dbOnline = health?.status === 'ok' && health?.database === 'connected';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0e141d] px-4 py-5">
      <div>
        <div className="flex items-center gap-2.5 px-2 pb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-lime-400/30 bg-lime-400/10 text-lime-400">
            <Crosshair className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-slate-100">AIMS</p>
            <p className="text-[11px] text-slate-400">Range Telemetry</p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border border-lime-400/30 bg-lime-400/10 text-lime-300'
                      : 'border border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="rounded-lg border border-slate-800/80 bg-[#111822] p-3 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              dbOnline ? 'bg-lime-400' : isSampleMode ? 'bg-amber-400' : 'bg-rose-400'
            }`}
          />
          <span className="font-medium text-slate-200">
            {dbOnline
              ? 'MySQL Connected'
              : isSampleMode
                ? 'Showing Sample Data'
                : 'Connecting...'}
          </span>
        </div>
        <p className="mt-1 truncate text-[11px] text-slate-400">
          {dbOnline
            ? health?.database_name
            : isSampleMode
              ? 'Backend offline · sample mode'
              : healthError ?? 'Checking backend'}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0b0f14] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-800/80 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 w-64 border-r border-slate-800">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-slate-400 hover:text-slate-100"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b0f14]/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-800 bg-[#111822] p-2 text-slate-300 hover:text-white lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-base font-semibold tracking-tight text-slate-100 sm:text-lg">
                  {getPageTitle(pathname)}
                </h1>
                <p className="text-[11px] text-slate-400">
                  {lastUpdated
                    ? `Updated ${lastUpdated.toLocaleTimeString()} · Auto-refresh 10s`
                    : 'Auto-refresh 10s'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by shooter"
                value={filters.shooterId ?? ''}
                onChange={(e) =>
                  setShooterId(e.target.value ? Number(e.target.value) : null)
                }
                className="rounded-lg border border-slate-800 bg-[#111822] px-2.5 py-1.5 text-xs text-slate-200 focus:border-lime-400/50 focus:outline-none"
              >
                <option value="">All Shooters</option>
                {shooters.map((s) => (
                  <option key={s.shooter_id} value={s.shooter_id}>
                    {s.display_name}
                  </option>
                ))}
              </select>

              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111822] px-2.5 py-1.5 text-xs text-slate-200 focus-within:border-lime-400/50">
                <span className="text-[11px] text-slate-400">From</span>
                <input
                  type="date"
                  aria-label="From date"
                  value={filters.fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="bg-transparent text-xs text-slate-200 focus:outline-none"
                />
              </label>

              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111822] px-2.5 py-1.5 text-xs text-slate-200 focus-within:border-lime-400/50">
                <span className="text-[11px] text-slate-400">To</span>
                <input
                  type="date"
                  aria-label="To date"
                  value={filters.toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="bg-transparent text-xs text-slate-200 focus:outline-none"
                />
              </label>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  Clear
                </button>
              )}

              <button
                type="button"
                onClick={triggerRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-lime-400/30 bg-lime-400/10 px-3 py-1.5 text-xs font-medium text-lime-300 transition hover:bg-lime-400/20 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {isSampleMode && !dbOnline && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
              <span>
                <strong className="font-semibold">Showing Sample Data</strong> — Backend is not connected.
              </span>
              <button
                type="button"
                onClick={triggerRefresh}
                className="rounded border border-amber-400/40 px-2 py-0.5 text-[11px] font-medium text-amber-100 hover:bg-amber-500/20"
              >
                Retry Live
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
