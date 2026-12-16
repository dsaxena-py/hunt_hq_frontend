import "server-only";

import type { FetchRun, Job, SearchQuery, WorkdayCompany } from "./types";

/**
 * Client for the Hunt HQ backend. Runs only on the server so the API token
 * never reaches the browser.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function config() {
  const base = process.env.HUNT_API_URL;
  if (!base) {
    throw new ApiError("HUNT_API_URL is not set. Add it to .env.local, e.g. HUNT_API_URL=http://localhost:8080", 0);
  }
  return { base: base.replace(/\/+$/, ""), token: process.env.HUNT_API_TOKEN };
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { base, token } = config();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${base}/api/v1${path}`, { ...init, headers, cache: "no-store" });
  } catch {
    throw new ApiError(`Can't reach the Hunt HQ backend at ${base}. Is it running?`, 0);
  }
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      throw new ApiError("The backend rejected the API token. Check HUNT_API_TOKEN matches the backend's API_TOKEN.", 401);
    }
    throw new ApiError(body?.error ?? `Backend returned HTTP ${res.status}`, res.status);
  }
  return body as T;
}

export interface JobFilters {
  status?: string;
  route?: string;
  q?: string;
  limit?: number;
  offset?: number;
}

export function listJobs(f: JobFilters) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  return request<{ jobs: Job[]; total: number }>(`/jobs?${qs}`);
}

export const getJob = (id: number) => request<Job>(`/jobs/${id}`);

export const updateJob = (id: number, body: { status: string }) =>
  request<Job>(`/jobs/${id}`, { method: "PATCH", body: JSON.stringify(body) });

export const listSearchQueries = () => request<{ search_queries: SearchQuery[] }>("/search-queries");
export const createSearchQuery = (body: Partial<SearchQuery>) =>
  request<SearchQuery>("/search-queries", { method: "POST", body: JSON.stringify(body) });
export const updateSearchQuery = (id: number, body: Partial<SearchQuery>) =>
  request<SearchQuery>(`/search-queries/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteSearchQuery = (id: number) => request<void>(`/search-queries/${id}`, { method: "DELETE" });

export const listWorkdayCompanies = () => request<{ workday_companies: WorkdayCompany[] }>("/workday-companies");
export const createWorkdayCompany = (body: Partial<WorkdayCompany>) =>
  request<WorkdayCompany>("/workday-companies", { method: "POST", body: JSON.stringify(body) });
export const updateWorkdayCompany = (id: number, body: Partial<WorkdayCompany>) =>
  request<WorkdayCompany>(`/workday-companies/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteWorkdayCompany = (id: number) => request<void>(`/workday-companies/${id}`, { method: "DELETE" });

export const startFetch = () => request<FetchRun>("/fetch-runs", { method: "POST" });
export const listFetchRuns = (limit = 10) => request<{ fetch_runs: FetchRun[] }>(`/fetch-runs?limit=${limit}`);
