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
  work_site?: "remote" | "hybrid" | "onsite";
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

export type WorkSite = "any" | "remote" | "hybrid" | "onsite";

export interface SearchQuery {
  id: number;
  role: string;
  location: string;
  work_site: WorkSite;
  salary_min: number | null;
  salary_max: number | null;
  salary_required: boolean;
  /** Text sent to JSearch, built from role and location. */
  query: string;
  country: string;
  date_posted: "all" | "today" | "3days" | "week" | "month";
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
  /** Jobs dropped by the search's salary or work-site filters. */
  filtered: number;
  errors?: string;
}

export interface User {
  id: number;
  email: string;
  created_at: string;
}

export type WorkAuthorization = "" | "citizen" | "permanent" | "visa" | "student" | "needs_permit";
export type RemotePreference = "" | "any" | "remote" | "hybrid" | "onsite";

export type EducationLevel = "" | "high_school" | "associate" | "bachelor" | "master" | "doctorate" | "other";
export type StartAvailability = "" | "immediately" | "2_weeks" | "1_month" | "2_months" | "3_months";

export interface Profile {
  first_name: string;
  last_name: string;
  preferred_name: string;
  pronouns: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  /** YYYY-MM-DD */
  date_of_birth: string;
  citizenship: string;
  education_level: EducationLevel;
  start_availability: StartAvailability;
  /** Voluntary self-identification; "decline" is always allowed. */
  gender: string;
  ethnicity: string;
  veteran: string;
  disability: string;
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

export interface ResumeRole {
  title: string;
  company: string;
  location: string;
  start: string;
  end: string;
  bullets: string[] | null;
}

export interface ResumeSchool {
  school: string;
  degree: string;
  field: string;
  start: string;
  end: string;
  details: string[] | null;
}

export interface ResumeProject {
  name: string;
  link: string;
  bullets: string[] | null;
}

/** A resume read into sections (empty object until it has been read). */
export interface ResumeDoc {
  name?: string;
  headline?: string;
  email?: string;
  phone?: string;
  location?: string;
  links?: string[] | null;
  summary?: string;
  skills?: string[] | null;
  experience?: ResumeRole[] | null;
  education?: ResumeSchool[] | null;
  projects?: ResumeProject[] | null;
  certifications?: string[] | null;
}

/** "" when the server has no Claude key, so resumes aren't read. */
export type ParseStatus = "" | "parsing" | "ready" | "failed";

export interface Resume {
  id: number;
  uploaded_at: string;
  file_name: string;
  content_type: string;
  size: number;
  parse_status: ParseStatus;
  parse_error?: string;
  parsed: ResumeDoc;
}

export interface ProfileResponse {
  email: string;
  profile: Profile;
  resume: Resume | null;
  /** Claude is configured: resumes are read and can be tailored. */
  ai_enabled: boolean;
  completion: Completion;
  trial: Trial;
  /** The latest trial extension request, if any. */
  request: TrialExtensionRequest | null;
  /** Whether the user may ask for more time now; if not, request_blocked says why. */
  can_request: boolean;
  request_blocked?: string;
  /** Can review trial extension requests (/admin/trials). */
  is_admin: boolean;
}

export type TrialRequestStatus = "pending" | "approved" | "declined";

export interface TrialExtensionRequest {
  id: number;
  created_at: string;
  reason: string;
  status: TrialRequestStatus;
  /** Days added, when approved. */
  days: number;
  /** The admin's note to the user. */
  response: string;
  decided_at: string | null;
}

/** GET /admin/trial-requests */
export interface AdminTrialRequest extends TrialExtensionRequest {
  email: string;
  name: string;
  signed_up_at: string;
  trial: Trial;
  earlier_requests: number;
}

/** The free trial (models.Trial in the backend). */
export interface Trial {
  ends_at: string;
  /** Whole days left, rounded up; 0 once it has ended. */
  days_left: number;
  active: boolean;
}

export interface MissingField {
  /** Profile field name, or "resume". */
  field: string;
  label: string;
  section: "resume" | "contact" | "personal" | "links" | "experience" | "work" | "self_id";
}

/** How much of what auto apply needs is in the profile. */
export interface Completion {
  percent: number;
  done: number;
  total: number;
  missing: MissingField[];
}

export type ResumeChoice = "uploaded" | "tailored";

/** GET /jobs/:id/auto-apply */
export interface AutoApplyOptions {
  supported: boolean;
  ats: string;
  completion: Completion;
  extension_connected: boolean;
  /** False once the free trial has ended: auto apply is paused. */
  trial_active: boolean;
  has_tailored: boolean;
  resume_file_name: string;
  application: Application | null;
}

export interface MissingSkill {
  skill: string;
  evidence: string;
  importance: "required" | "preferred";
}

/** Most skills a tailored resume lists (models.MaxSkills in the backend). */
export const MAX_SKILLS = 25;

export interface SkillRank {
  skill: string;
  relevance: "high" | "medium" | "low";
  reason: string;
}

export interface BulletEdit {
  id: string;
  experience: number;
  bullet: number;
  original: string;
  suggested: string;
  reason: string;
}

export interface ReviewAnalysis {
  score: number;
  verdict: string;
  matched: string[] | null;
  missing: MissingSkill[] | null;
  /** Every skill on the resume; missing on checks run before ranking existed. */
  skill_ranks?: SkillRank[] | null;
  bullet_edits: BulletEdit[] | null;
  summary_suggested: string;
  summary_reason: string;
  tips: string[] | null;
}

export interface ReviewSelection {
  add_skills: string[] | null;
  remove_skills?: string[] | null;
  bullet_ids: string[] | null;
  use_summary: boolean;
}

export interface ResumeReview {
  id: number;
  job_id: number;
  status: "analyzing" | "ready" | "failed";
  error?: string;
  updated_at: string;
  analysis: ReviewAnalysis;
  selection: ReviewSelection;
}

export interface ResumeReviewResponse {
  ai_enabled: boolean;
  resume: { file_name: string; parse_status: ParseStatus; parse_error?: string } | null;
  review: ResumeReview | null;
  running: boolean;
  /** The resume was replaced after this check. */
  outdated: boolean;
  /** The resume as read, and with the chosen changes applied. */
  original?: ResumeDoc;
  tailored?: ResumeDoc;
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
  | "submitting"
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
  resume_choice: ResumeChoice;
  auto_submit: boolean;
  /** What the extension needs from the user, when status is needs_you. */
  submit_note?: string;
}

export interface ApplicationsResponse {
  applications: Application[];
  counts: Partial<Record<ApplicationStatus, number>>;
  preparing: boolean;
  can_prepare: number;
  ai_enabled: boolean;
}
