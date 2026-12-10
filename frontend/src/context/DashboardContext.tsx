import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { apiClient, subscribeSampleMode } from '../api/client';
import type { DashboardFilters, HealthResponse, Shooter } from '../types/api';

interface DashboardContextValue {
  filters: DashboardFilters;
  setShooterId: (shooterId: number | null) => void;
  setFromDate: (fromDate: string) => void;
  setToDate: (toDate: string) => void;
  clearFilters: () => void;
  shooters: Shooter[];
  health: HealthResponse | null;
  healthError: string | null;
  isSampleMode: boolean;
  refreshTick: number;
  isRefreshing: boolean;
  setIsRefreshing: (value: boolean) => void;
  lastUpdated: Date | null;
  markUpdated: () => void;
  triggerRefresh: () => void;
}

const DashboardContext = createContext<DashboardContextValue | undefined>(undefined);

const AUTO_REFRESH_MS = 10_000;
const DEFAULT_FROM_DATE = '2026-12-01';

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<DashboardFilters>(() => ({
    shooterId: null,
    fromDate: DEFAULT_FROM_DATE,
    toDate: getTodayIsoDate(),
  }));
  const [shooters, setShooters] = useState<Shooter[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [isSampleMode, setIsSampleMode] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadMetadata = useCallback(async (signal?: AbortSignal) => {
    try {
      const [healthRes, shootersRes] = await Promise.all([
        apiClient.getHealth(signal),
        apiClient.getShooters(signal),
      ]);
      setHealth(healthRes);
      setHealthError(null);
      setShooters(shootersRes);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setHealth(null);
      setHealthError(err instanceof Error ? err.message : 'Unable to reach API');
    }
  }, []);

  useEffect(() => {
    return subscribeSampleMode(setIsSampleMode);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadMetadata(controller.signal);
    return () => controller.abort();
  }, [loadMetadata, refreshTick]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setRefreshTick((t) => t + 1);
      }
    }, AUTO_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, []);

  const setShooterId = useCallback((shooterId: number | null) => {
    setFilters((prev) => ({ ...prev, shooterId }));
  }, []);

  const setFromDate = useCallback((fromDate: string) => {
    setFilters((prev) => ({ ...prev, fromDate }));
  }, []);

  const setToDate = useCallback((toDate: string) => {
    setFilters((prev) => ({ ...prev, toDate }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      shooterId: null,
      fromDate: DEFAULT_FROM_DATE,
      toDate: getTodayIsoDate(),
    });
  }, []);

  const markUpdated = useCallback(() => {
    setLastUpdated(new Date());
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const value = useMemo<DashboardContextValue>(
    () => ({
      filters,
      setShooterId,
      setFromDate,
      setToDate,
      clearFilters,
      shooters,
      health,
      healthError,
      isSampleMode,
      refreshTick,
      isRefreshing,
      setIsRefreshing,
      lastUpdated,
      markUpdated,
      triggerRefresh,
    }),
    [
      filters,
      setShooterId,
      setFromDate,
      setToDate,
      clearFilters,
      shooters,
      health,
      healthError,
      isSampleMode,
      refreshTick,
      isRefreshing,
      lastUpdated,
      markUpdated,
      triggerRefresh,
    ]
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used inside DashboardProvider');
  }
  return ctx;
}
