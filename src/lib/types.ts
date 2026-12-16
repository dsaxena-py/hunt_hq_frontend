export type JobStatus = "new" | "ready" | "applied" | "skipped";
export type ApplyRoute = "auto" | "manual";

export interface ApplyOption {
  publisher: string;
  link: string;
  is_direct: boolean;
  ats: string;
}

export interface Job {
  id: number;
  created_at: string;
  updated_at: string;
  source: string;
  external_id: string;
  publisher: string;
  title: string;
  company: string;
  company_website?: string;
  company_logo?: string;
  description?: string;
  employment_type?: string;
  location?: string;
  city?: string;
  state?: string;
  country?: string;
  is_remote: boolean;
  salary_min?: number;
  salary_max?: number;
  salary_period?: string;
  posted_at?: string;
  apply_link: string;
  apply_ats: string;
  apply_route: ApplyRoute;
  apply_options: ApplyOption[] | null;
  highlights?: Record<string, string[]>;
  status: JobStatus;
  search_query_id?: number;
}

export interface SearchQuery {
  id: number;
  query: string;
  country: string;
  date_posted: "all" | "today" | "3days" | "week" | "month";
  remote_only: boolean;
  employment_types: string;
  job_requirements: string;
  num_pages: number;
  enabled: boolean;
}

export interface WorkdayCompany {
  id: number;
  name: string;
  careers_url: string;
  search_text: string;
  enabled: boolean;
}

export interface FetchRun {
  id: number;
  started_at: string;
  finished_at?: string;
  trigger: "schedule" | "manual";
  found: number;
  created: number;
  errors?: string;
}

/**
 * Result of a server action, shown by forms. On failure, `fields` holds what
 * was submitted so the form can show it again (React clears forms after submit).
 */
export type ActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string; fields?: Record<string, string> };
