import {
  getSampleSessionDetail,
  getSampleSessions,
  getSampleSessionShots,
  getSampleSummary,
  getSampleTrends,
  SAMPLE_SHOOTERS,
} from '../data/sampleData';
import type {
  DashboardFilters,
  DashboardSummary,
  DashboardTrendPoint,
  HealthResponse,
  PaginatedSessionsResponse,
  SessionDetail,
  Shooter,
  ShotDetailItem,
} from '../types/api';

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;
export const API_BASE_URL = (RAW_BASE_URL && RAW_BASE_URL.trim()
  ? RAW_BASE_URL.trim()
  : 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

type SampleModeListener = (isSample: boolean) => void;
const sampleListeners = new Set<SampleModeListener>();
let currentSampleMode = false;

export function subscribeSampleMode(listener: SampleModeListener): () => void {
  sampleListeners.add(listener);
  listener(currentSampleMode);
  return () => {
    sampleListeners.delete(listener);
  };
}

function setSampleMode(value: boolean) {
  if (currentSampleMode !== value) {
    currentSampleMode = value;
    for (const listener of sampleListeners) {
      listener(value);
    }
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function isOfflineOrUnavailable(err: unknown): boolean {
  if (err instanceof DOMException && err.name === 'AbortError') return false;
  if (err instanceof ApiError) return err.status >= 500;
  return true;
}

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const detail =
      parsed && typeof parsed === 'object' && 'detail' in parsed && typeof (parsed as { detail: unknown }).detail === 'string'
        ? (parsed as { detail: string }).detail
        : `Request failed with HTTP ${response.status}`;
    throw new ApiError(detail, response.status);
  }

  setSampleMode(false);
  return parsed as T;
}

async function fetchWithFallback<T>(
  path: string,
  fallback: () => T,
  signal?: AbortSignal
): Promise<T> {
  try {
    return await fetchJson<T>(path, signal);
  } catch (err) {
    if (isOfflineOrUnavailable(err)) {
      setSampleMode(true);
      return fallback();
    }
    throw err;
  }
}

function buildFilterParams(
  filters: DashboardFilters,
  extra?: Record<string, string | number>
): string {
  const params = new URLSearchParams();
  if (filters.shooterId !== null) {
    params.set('shooter_id', String(filters.shooterId));
  }
  if (filters.fromDate) {
    params.set('from_date', filters.fromDate);
  }
  if (filters.toDate) {
    params.set('to_date', filters.toDate);
  }
  if (extra) {
    for (const [key, val] of Object.entries(extra)) {
      params.set(key, String(val));
    }
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

export const apiClient = {
  getHealth(signal?: AbortSignal): Promise<HealthResponse> {
    return fetchJson<HealthResponse>('/api/health', signal);
  },

  getShooters(signal?: AbortSignal): Promise<Shooter[]> {
    return fetchWithFallback('/api/shooters', () => SAMPLE_SHOOTERS, signal);
  },

  getDashboardSummary(filters: DashboardFilters, signal?: AbortSignal): Promise<DashboardSummary> {
    return fetchWithFallback(
      `/api/dashboard/summary${buildFilterParams(filters)}`,
      () => getSampleSummary(filters),
      signal
    );
  },

  getDashboardTrends(filters: DashboardFilters, signal?: AbortSignal): Promise<DashboardTrendPoint[]> {
    return fetchWithFallback(
      `/api/dashboard/trends${buildFilterParams(filters)}`,
      () => getSampleTrends(filters),
      signal
    );
  },

  getSessions(
    filters: DashboardFilters,
    page: number,
    pageSize: number,
    signal?: AbortSignal
  ): Promise<PaginatedSessionsResponse> {
    return fetchWithFallback(
      `/api/sessions${buildFilterParams(filters, { page, page_size: pageSize })}`,
      () => getSampleSessions(filters, page, pageSize),
      signal
    );
  },

  async getSessionDetail(sessionId: number, signal?: AbortSignal): Promise<SessionDetail> {
    try {
      return await fetchJson<SessionDetail>(`/api/sessions/${sessionId}`, signal);
    } catch (err) {
      if (isOfflineOrUnavailable(err)) {
        setSampleMode(true);
        const found = getSampleSessionDetail(sessionId);
        if (found) return found;
        throw new ApiError(`Sample session ${sessionId} not found.`, 404);
      }
      throw err;
    }
  },

  async getSessionShots(sessionId: number, signal?: AbortSignal): Promise<ShotDetailItem[]> {
    try {
      return await fetchJson<ShotDetailItem[]>(`/api/sessions/${sessionId}/shots`, signal);
    } catch (err) {
      if (isOfflineOrUnavailable(err)) {
        setSampleMode(true);
        return getSampleSessionShots(sessionId);
      }
      throw err;
    }
  },
};
