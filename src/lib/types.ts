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

export interface User {
  id: number;
  email: string;
  created_at: string;
}

export type WorkAuthorization = "" | "citizen" | "permanent" | "visa" | "student" | "needs_permit";
export type RemotePreference = "" | "any" | "remote" | "hybrid" | "onsite";

export interface Profile {
  first_name: string;
  last_name: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  current_title: string;
  current_company: string;
  years_experience: number | null;
  work_authorization: WorkAuthorization;
  needs_sponsorship: boolean | null;
  willing_to_relocate: boolean | null;
  target_titles: string[] | null;
  target_locations: string[] | null;
  remote_preference: RemotePreference;
  min_salary: number | null;
  salary_currency: string;
}

export interface Resume {
  id: number;
  uploaded_at: string;
  file_name: string;
  content_type: string;
  size: number;
}

export interface ProfileResponse {
  email: string;
  profile: Profile;
  resume: Resume | null;
}

/**
 * Result of a server action, shown by forms. On failure, `fields` holds what
 * was submitted so the form can show it again (React clears forms after submit).
 */
export type ActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string; fields?: Record<string, string> };

export type ApplicationStatus =
  | "preparing"
  | "needs_review"
  | "ready"
  | "approved"
  | "submitted"
  | "needs_you"
  | "failed";

export type AnswerType = "text" | "textarea" | "select" | "multi_select" | "file";

export interface Answer {
  id: string;
  label: string;
  type: AnswerType;
  required: boolean;
  options?: string[];
  /** multi_select values are joined with "\n" */
  value: string;
  source: "" | "profile" | "ai" | "user";
  needs_review: boolean;
  sensitive?: boolean;
  note?: string;
}

export interface Application {
  id: number;
  created_at: string;
  updated_at: string;
  job_id: number;
  job?: Pick<
    Job,
    | "id"
    | "title"
    | "company"
    | "company_logo"
    | "location"
    | "is_remote"
    | "posted_at"
    | "apply_link"
    | "salary_min"
    | "salary_max"
    | "salary_period"
    | "status"
  >;
  status: ApplicationStatus;
  ats: string;
  apply_link: string;
  answers: Answer[] | null;
  cover_letter: string;
  questions_complete: boolean;
  error?: string;
  prepared_at: string | null;
  approved_at: string | null;
  submitted_at: string | null;
}

export interface ApplicationsResponse {
  applications: Application[];
  counts: Partial<Record<ApplicationStatus, number>>;
  preparing: boolean;
  can_prepare: number;
  ai_enabled: boolean;
}
