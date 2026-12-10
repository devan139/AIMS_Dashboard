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

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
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

  return parsed as T;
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
    return fetchJson<Shooter[]>('/api/shooters', signal);
  },

  getDashboardSummary(filters: DashboardFilters, signal?: AbortSignal): Promise<DashboardSummary> {
    return fetchJson<DashboardSummary>(
      `/api/dashboard/summary${buildFilterParams(filters)}`,
      signal
    );
  },

  getDashboardTrends(filters: DashboardFilters, signal?: AbortSignal): Promise<DashboardTrendPoint[]> {
    return fetchJson<DashboardTrendPoint[]>(
      `/api/dashboard/trends${buildFilterParams(filters)}`,
      signal
    );
  },

  getSessions(
    filters: DashboardFilters,
    page: number,
    pageSize: number,
    signal?: AbortSignal
  ): Promise<PaginatedSessionsResponse> {
    return fetchJson<PaginatedSessionsResponse>(
      `/api/sessions${buildFilterParams(filters, { page, page_size: pageSize })}`,
      signal
    );
  },

  getSessionDetail(sessionId: number, signal?: AbortSignal): Promise<SessionDetail> {
    return fetchJson<SessionDetail>(`/api/sessions/${sessionId}`, signal);
  },

  getSessionShots(sessionId: number, signal?: AbortSignal): Promise<ShotDetailItem[]> {
    return fetchJson<ShotDetailItem[]>(`/api/sessions/${sessionId}/shots`, signal);
  },
};
