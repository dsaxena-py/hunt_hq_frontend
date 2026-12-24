export type JobStatus = "new" | "saved" | "ready" | "applied" | "skipped";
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
  /** The watched company whose careers page this job was found on. */
  watch_id?: number;
  /** What the posting says about visa sponsorship. */
  visa_posting: VisaPosting;
  visa_quote?: string;
  /** The employer's H-1B filing history, when the data has it. */
  sponsor?: SponsorEmployer;
  applied_at?: string;
  outcome: Outcome;
  outcome_at?: string;
  /** How well the job fits the resume, 0-100 (null without a parsed resume). */
  match_score: number | null;
  /** Skills the posting asks for that the resume shows / doesn't show. */
  match_hits: string[] | null;
  match_missing: string[] | null;
  /** The employer looks like a staffing agency or job reseller. */
  staffing: boolean;
  /** When we emailed to ask whether the company replied. */
  reply_check_at?: string;
  /** When the user last said there's no reply yet. */
  no_reply_at?: string;
  /** The user's last follow-up, and how many they've sent. */
  followed_up_at?: string;
  follow_ups: number;
  /** Longest notice period the posting accepts (0: immediate joiners), when it says. */
  notice_days?: number;
  /** A hint that an H-1B here may be cap-exempt: the posting says so, a university, or a research institute. */
  cap_exempt: CapExempt;
  /** The posting's sentence, when it says so. */
  cap_exempt_quote?: string;
  /** H-1B pay at this employer for similar titles, then for all its filings (title ""). Job page only. */
  h1b_wages?: H1BWage[];
  /** The posting's "talent pool" / evergreen sentence, when it has one. */
  evergreen_quote?: string;
  /** Whether the job looks real and still open (from what's stored; the job page reads the board). */
  freshness?: Freshness;
  /** How often this employer answers applications, from what Hunt HQ users recorded. */
  replies?: ReplyStats;
}

export type FreshLevel = "ok" | "caution" | "likely_ghost" | "closed";

export interface FreshSignal {
  code: string;
  text: string;
  /** Makes the job look more real. */
  good: boolean;
}

export interface Freshness {
  level: FreshLevel;
  signals: FreshSignal[] | null;
  days_open?: number;
  /** Whether the company's board listed it at checked_at; absent when we can't read its board. */
  listed?: boolean;
  checked_at?: string;
  forecast?: {
    median_days: number;
    closed: number;
    scope: "company" | "all";
    days_left?: number;
    soon: boolean;
  };
}

export interface ReplyStats {
  company: string;
  applications: number;
  replies: number;
  interviews: number;
  median_days?: number;
  /** False while too few applications from too few people are counted (the numbers are then 0). */
  enough: boolean;
  mine?: { applications: number; replies: number };
}

/** GET /companies/replies */
export interface ReplyCompanies {
  companies: ReplyStats[];
  min_applications: number;
  min_people: number;
  wait_days: number;
}

export type OfferStatus = "" | "writing" | "ready" | "failed";
export type OfferResult = "" | "accepted" | "declined" | "negotiating";

export interface OfferAsk {
  item: string;
  ask: string;
  why: string;
}

export interface OfferPlan {
  summary?: string;
  asks?: OfferAsk[] | null;
  talking_points?: string[] | null;
  email?: string;
  call_script?: string[] | null;
  questions?: string[] | null;
  avoid?: string[] | null;
}

export interface Offer {
  id: number;
  created_at: string;
  updated_at: string;
  job_id: number;
  /** Yearly amounts in this currency. */
  currency: string;
  base: number;
  bonus: number;
  sign_on: number;
  equity: string;
  equity_value: number;
  location: string;
  start_date: string;
  deadline: string;
  other_offers: string;
  notes: string;
  priorities: string[] | null;
  status: OfferStatus;
  error?: string;
  plan: OfferPlan;
  plan_at?: string;
  result: OfferResult;
  final_base: number;
}

export interface Benchmark {
  label: string;
  source: "posting" | "h1b" | "profile";
  low: number;
  mid: number;
  high: number;
}

/** GET /jobs/:id/offer */
export interface OfferState {
  offer: Offer | null;
  benchmarks: Benchmark[] | null;
  currency: string;
  ai_enabled: boolean;
  priorities: string[];
}

export type OfferInput = Pick<
  Offer,
  | "currency"
  | "base"
  | "bonus"
  | "sign_on"
  | "equity"
  | "equity_value"
  | "location"
  | "start_date"
  | "deadline"
  | "other_offers"
  | "notes"
> & { priorities: string[] };

export type CapExempt = "" | "posting" | "university" | "research";

/** What an employer paid in certified H-1B filings for a title, per year. */
export interface H1BWage {
  /** Upper case as filed; "" for all the employer's filings. */
  title: string;
  fiscal_year: string;
  filings: number;
  min: number;
  p25: number;
  median: number;
  p75: number;
  max: number;
}

export interface H1BEmployer {
  key: string;
  name: string;
  fiscal_year: string;
  filings: number;
}

export interface HiddenCompany {
  id: number;
  name: string;
  created_at: string;
}

export interface Preferences {
  digest_email: boolean;
  /** The "did they reply?" email, 5 days after applying. */
  checkin_email: boolean;
  /** College hunt: deadline reminders 14, 7 and 2 days before. */
  deadline_email: boolean;
  hide_staffing: boolean;
  hidden_companies: HiddenCompany[];
}

export type VisaPosting = "yes" | "no" | "";
export type Outcome = "" | "replied" | "interview" | "offer" | "rejected";

export interface SponsorEmployer {
  name: string;
  fiscal_year: string;
  /** Certified H-1B applications (LCAs) that year. */
  filings: number;
  top_titles: { title: string; count: number }[];
}

export interface VisaData {
  loaded: boolean;
  employers: number;
  fiscal_year: string;
}

export interface WatchedCompany {
  id: number;
  created_at: string;
  name: string;
  ats: "greenhouse" | "lever" | "ashby";
  slug: string;
  /** Comma-separated roles; empty uses the user's search roles. */
  keywords: string;
  location: string;
  enabled: boolean;
  last_checked_at: string | null;
  last_error?: string;
  /** Matching openings at the last check. */
  openings: number;
}

export interface Alert {
  id: number;
  created_at: string;
  kind: "new_job" | "weekly_report";
  job_id?: number;
  title: string;
  body: string;
  link: string;
  logo?: string;
  read_at: string | null;
}

export type PrepCategory = "behavioral" | "technical" | "role" | "motivation";

export interface InterviewPack {
  company_brief: string;
  role_focus: string[];
  questions: { category: PrepCategory; question: string; why: string; tips: string; stories: number[] }[];
  stories: {
    title: string;
    source: string;
    situation: string;
    task: string;
    action: string;
    result: string;
    gaps: string[];
  }[];
  questions_to_ask: string[];
  checklist: string[];
}

export interface InterviewPrep {
  id: number;
  updated_at: string;
  job_id: number;
  status: "preparing" | "ready" | "failed";
  error?: string;
  used_resume: boolean;
  pack: InterviewPack;
}

export interface InterviewPrepResponse {
  ai_enabled: boolean;
  prep: InterviewPrep | null;
  running: boolean;
}

export interface ReportStats {
  found: number;
  applied: number;
  auto_applied: number;
  responses: number;
  interviews: number;
  offers: number;
  rejections: number;
}

export interface Report {
  start: string;
  end: string;
  weeks_ago: number;
  this: ReportStats;
  previous: ReportStats;
  days: { date: string; found: number; applied: number }[];
  funnel: { applied: number; responses: number; interviews: number; offers: number; rejections: number };
  sources: {
    kind: "search" | "watch" | "other";
    id?: number;
    name: string;
    found_week: number;
    found: number;
    applied: number;
    responses: number;
    interviews: number;
  }[];
  resume: { choice: "uploaded" | "tailored"; applied: number; responses: number; interviews: number }[];
  waiting: { id: number; title: string; company: string; company_logo?: string; applied_at: string }[];
  waiting_total: number;
  first_job_at: string | null;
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
  /** The resume this search's jobs use; null for the default. */
  resume_id: number | null;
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
  trigger: "schedule" | "search" | "manual";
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
  /** What the user is hunting: a job or a university place. */
  mode?: Mode;
}

/** Jobs or College hunt (users.mode in the backend). */
export type Mode = "jobs" | "college";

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
  /** Asked on Indian applications. CTC is yearly, in salary_currency. */
  notice_period_days: number | null;
  serving_notice: boolean | null;
  /** YYYY-MM-DD */
  last_working_day: string;
  current_ctc: number | null;
  expected_ctc: number | null;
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
  /** Tells the user's resumes apart, e.g. "Product manager". */
  name: string;
  /** Fills the profile and is used for searches that don't pick another. */
  is_default: boolean;
  file_name: string;
  content_type: string;
  size: number;
  parse_status: ParseStatus;
  parse_error?: string;
  parsed: ResumeDoc;
}

/** A resume in a list (without its parsed contents). */
export type ResumeSummary = Omit<Resume, "parsed">;

export interface ProfileResponse {
  email: string;
  profile: Profile;
  /** The default resume. */
  resume: Resume | null;
  /** All of the user's resumes, the default first. */
  resumes: ResumeSummary[];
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
  /** The user's plan (Free, the trial, Starter or Pro) and its limits. */
  plan: Plan;
  /** The user's market: from the profile's country, else their IP address. */
  region: RegionInfo;
  /** When the profile picture last changed (Unix ms), 0 without one. */
  avatar_at: number;
  mode: Mode;
  /** The College plan; `plan` is the Jobs plan. */
  college_plan: Plan;
}

export type Tier = "free" | "trial" | "starter" | "pro";
export type PaidTier = "starter" | "pro";
/** Price list: US subscriptions or India one-time passes. */
export type Region = "us" | "in";

/** A user's or visitor's market (region.Info in the backend). */
export interface RegionInfo {
  /** "us", "in", or "" where Hunt HQ isn't open yet. */
  region: Region | "";
  /** Two-letter country code, when known. */
  country: string;
  /** False when neither the profile nor the address told (treated as the US). */
  known: boolean;
}

/** GET /region-request */
export interface RegionRequestState extends RegionInfo {
  requested: boolean;
  requested_at?: string;
}

/** A promo code (admin view). */
export interface PromoCode {
  id: number;
  created_at: string;
  code: string;
  trial_days: number;
  /** 0: no limit. */
  max_uses: number;
  expires_at: string | null;
  active: boolean;
  note: string;
  uses: number;
}

export interface AdminRegionRequest {
  id: number;
  created_at: string;
  email: string;
  country: string;
  note: string;
}

/** What a plan allows (plans.Limits in the backend). */
export interface PlanLimits {
  searches: number;
  watchlist: number;
  /** Per 24 hours on paid plans; in total during the trial. */
  applications: number;
  resume_checks: number;
  interview_preps: number;
  resume_reads: number;
  mock_interviews: number;
  offer_plans: number;
}

/** College hunt's limits (plans.CollegeLimits in the backend). */
export interface CollegeLimits {
  programs: number;
  page_reads: number;
  essay_reviews: number;
}

/** plans.Plan in the backend. */
export interface Plan {
  tier: Tier;
  /** "jobs" or "college". */
  product?: Mode;
  /** Jobs limits (all 0 on a College plan). */
  limits: PlanLimits;
  /** College limits, on a College plan. */
  college?: CollegeLimits;
  /** When a paid plan or the trial ends; for a renewing subscription, the next renewal. */
  until: string | null;
  months?: number;
  /** A subscription (US) rather than a one-time pass. */
  renews: boolean;
  /** A subscription set to end at `until`. */
  cancels: boolean;
  status?: string;
  paid: boolean;
  /** Monthly allowances (and the trial's totals) count from here. */
  period_start: string;
}

export type PlanUsage = PlanLimits;

/** A paid plan as the backend names it. */
export type PlanID = PaidTier | `college_${PaidTier}`;

export interface BillingOffer {
  region: Region;
  plan: PlanID;
  months: number;
  /** Cents or paise. */
  amount: number;
  currency: "usd" | "inr";
  renews: boolean;
}

export interface Payment {
  id: number;
  created_at: string;
  /** "starter", "pro", "college_starter" or "college_pro". */
  plan: PlanID;
  months: number;
  renews: boolean;
  amount: number;
  currency: string;
  status: "paid" | "refunded";
  note?: string;
}

/** GET /billing */
export interface BillingState {
  /** Payments are set up on the backend. */
  enabled: boolean;
  /** Follows the user's mode: Jobs or College plans. */
  product: Mode;
  plan: Plan;
  /** Jobs usage (zero in College mode). */
  usage: PlanUsage;
  /** Jobs tiers (absent in College mode). */
  tiers?: Record<Tier, PlanLimits>;
  college_usage?: CollegeLimits;
  college_tiers?: Record<Tier, CollegeLimits>;
  /** Prices of the user's market only (none where Hunt HQ isn't open). */
  offers: BillingOffer[];
  /** The user's market: "us", "in", or "" (not open yet). */
  region: Region | "";
  country: string;
  has_customer: boolean;
  payments: Payment[];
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
  /** False on plans without applications (Free): auto apply is unavailable. */
  can_apply: boolean;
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
  /** The resume this job uses (its search's, or the default). */
  resume: { id: number; name: string; file_name: string; parse_status: ParseStatus; parse_error?: string } | null;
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
  source: "" | "profile" | "ai" | "user" | "bank";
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

/** An answer in the user's answer bank. */
export interface SavedAnswer {
  id: number;
  created_at: string;
  updated_at: string;
  question: string;
  answer: string;
  /** Applications it filled. */
  uses: number;
}

/** A follow-up the user can send themselves. */
export interface FollowUpDraft {
  subject: string;
  body: string;
  /** For LinkedIn (300 characters at most). */
  note: string;
}

export interface FollowUpDue {
  job: Job;
  draft: FollowUpDraft;
}

export interface FollowUpState {
  due: boolean;
  next_due: string | null;
  follow_ups: number;
  followed_up_at: string | null;
  max: number;
  draft?: FollowUpDraft;
}

export type ReplyAnswer = "replied" | "interview" | "offer" | "rejected" | "no_reply";

/** What a "did they reply?" link is about. */
export interface ReplyInfo {
  title: string;
  company: string;
  outcome: Outcome;
  no_reply_at: string | null;
  applied_at: string | null;
}

/** Which email an unsubscribe link turns off. */
export type EmailList = "digest" | "checkin" | "deadlines";

export type OPTKind = "opt" | "stem";

export interface OPTJob {
  employer: string;
  start: string;
  /** "" while it continues. */
  end: string;
}

export interface OPTPlan {
  kind: OPTKind;
  start_date: string;
  end_date: string;
  jobs: OPTJob[];
  updated_at: string;
}

/** The OPT unemployment count today (opt.Result in the backend). */
export interface OPTResult {
  allowed: number;
  used: number;
  left: number;
  employed: boolean;
  started: boolean;
  ended: boolean;
  /** If unemployed from today on, the last day within the limit. */
  last_day: string | null;
  over: boolean;
  days_to_end: number;
}

export type MockStatus = "preparing" | "active" | "done" | "failed";
export type MockTurnStatus = "" | "grading" | "graded" | "skipped" | "failed";

export interface MockFeedback {
  score: number;
  summary: string;
  strengths: string[];
  improve: string[];
  /** The answer reworked from the user's own facts; missing details in [brackets]. */
  stronger: string;
}

export interface MockTurn {
  category: string;
  question: string;
  answer: string;
  status: MockTurnStatus;
  feedback?: MockFeedback;
  error?: string;
}

export interface MockInterview {
  id: number;
  created_at: string;
  updated_at: string;
  job_id: number;
  status: MockStatus;
  error?: string;
  turns: MockTurn[];
  /** Average of the graded answers (1-5), once done. */
  score: number;
}

// College hunt (internal/models/college.go in the backend).

export type StudyLevel = "bachelor" | "master" | "phd";
export type ProgramStatus = "researching" | "applying" | "submitted" | "admitted" | "waitlisted" | "rejected" | "accepted";

export interface TestScore {
  test: string;
  score: string;
  /** YYYY-MM-DD or "". */
  date: string;
  /** Not taken yet. */
  planned: boolean;
}

/** GET/PUT /college/profile */
export interface CollegeProfile {
  updated_at?: string;
  current_level: string;
  institution: string;
  field: string;
  grade: string;
  grade_scale: string;
  graduation_year: number | null;
  work_years: number | null;
  tests: TestScore[];
  target_level: StudyLevel | "";
  target_fields: string[];
  /** ISO codes: US, GB, CA, AU, DE, IN. */
  target_countries: string[];
  intake_term: string;
  intake_year: number | null;
  /** Yearly budget for tuition and living. */
  budget: number | null;
  budget_currency: string;
  /** ISO 3166-1 alpha-2 code or "" (for the visa steps). */
  citizenship: string;
}

/** An entry of the built-in university directory. */
export interface University {
  id: number;
  name: string;
  country: string;
  state: string;
  website: string;
  /** The course list read from the university's site: "", reading, ready or failed. */
  courses_status?: ReadStatus;
  courses_error?: string;
  courses_at?: string | null;
  courses_pages?: string[];
  /** "cricos" when the course list comes from that register (never read from the site). */
  courses_from?: string;
  official?: UniversityOfficial;
}

/**
 * What government datasets say about a university: College Scorecard (US,
 * undergraduate figures, US dollars a year) or CRICOS (Australia). Missing
 * values weren't published.
 */
export interface UniversityOfficial {
  source?: "scorecard" | "cricos";
  as_of?: string;
  admission_rate?: number;
  sat_average?: number;
  sat_reading_mid?: number;
  sat_math_mid?: number;
  act_mid?: number;
  undergraduates?: number;
  graduates?: number;
  tuition_in_state?: number;
  tuition_out_of_state?: number;
  cost_of_attendance?: number;
  international_capacity?: number;
}

/** A course's figures from the CRICOS register (whole-course money, AUD). */
export interface CourseOfficial {
  source?: "cricos";
  code?: string;
  level_name?: string;
  field?: string;
  duration_weeks?: number;
  language?: string;
  currency?: string;
  tuition?: number;
  other_fees?: number;
  total_cost?: number;
  as_of?: string;
}

/** A field of study a US university awards degrees in (College Scorecard). */
export interface DegreeField {
  id: number;
  cip: string;
  level: string;
  title: string;
  /** Degrees awarded in the latest reported year. */
  awards: number | null;
  /** Medians: earnings a year after completing, federal loan debt. */
  earnings_median: number | null;
  debt_median: number | null;
  /** The university's own pages for programs in this field, each checked to load on its site. */
  links: { url: string; title: string }[];
  /** The shortlist entry added from this field, if any. */
  program_id: number | null;
}

/** A search result: how many courses are known, and how many match the field filter. */
export interface UniversityHit extends University {
  courses: number;
  field_courses: number;
  /** US: Scorecard fields of study matching the field filter. */
  field_degrees: number;
}

/** A course in a university's list. */
export interface CourseRow {
  id: number;
  name: string;
  level: string;
  /** Hunt HQ's sorting label, not a fact from the page. */
  subject: string;
  link: string;
  /** The student's program for this course, when it's on the shortlist. */
  program_id: number | null;
  source: string;
  official?: CourseOfficial;
}

export interface UniversityView {
  university: University;
  courses: CourseRow[];
  total: number;
  /** Why a read didn't start (daily cap, not available). */
  note: string;
  can_read: boolean;
  /** US: fields of study from College Scorecard, filtered like the courses. */
  degrees: DegreeField[];
  degrees_total: number;
}

export interface Course {
  id: number;
  university_id: number;
  name: string;
  level: string;
  subject: string;
  link: string;
  listed_on: string;
  source: string;
  detail_status: ReadStatus;
  detail_error: string;
  detail_at: string | null;
  detail_link: string;
  official: CourseOfficial;
}

/** What a course's page states; averages hold admitted students' averages in min_score. */
export interface CourseDetails extends ProgramDetails {
  summary?: Quoted;
  intake_size?: Quoted;
  living_cost?: Quoted;
  averages?: PageTest[] | null;
}

export interface CourseView {
  course: Course;
  details: CourseDetails;
  university: { id: number; name: string; country: string; website: string; official: UniversityOfficial };
  program_id: number | null;
  note: string;
  can_read: boolean;
}

/** A program on the student's shortlist. */
export interface CollegeProgram {
  id: number;
  created_at: string;
  updated_at: string;
  university_id: number | null;
  university: string;
  country: string;
  website: string;
  program: string;
  level: StudyLevel | "";
  link: string;
  /** YYYY-MM-DD or "". */
  deadline: string;
  status: ProgramStatus;
  status_at: string | null;
  notes: string;
  /** Reading the program page: "", reading, ready or failed. */
  read_status: ReadStatus;
  read_error: string;
  read_at: string | null;
  /** The link that was read (the program's link may have changed since). */
  read_link: string;
  details: ProgramDetails;
  confirmed_at: string | null;
  checklist: ChecklistItem[] | null;
  /** Costs per year in cost_currency, as the student enters them. */
  tuition_year: number | null;
  living_year: number | null;
  cost_currency: string;
  duration_months: number | null;
  /** Date to answer an offer by, YYYY-MM-DD or "". */
  reply_by: string;
}

export type ReadStatus = "" | "reading" | "ready" | "failed";

/** A value the program page states, with the page's own words. */
export interface Quoted {
  value: string;
  quote: string;
}

export interface PageDeadline {
  label: string;
  /** YYYY-MM-DD only when the page gives day, month and year. */
  date: string;
  text: string;
  quote: string;
}

export interface PageTest {
  test: string;
  name: string;
  min_score: string;
  quote: string;
}

export interface PageDocument {
  kind: string;
  label: string;
  count: number;
  quote: string;
}

/** What the program page says, every fact with a quote checked against the page. */
export interface ProgramDetails {
  program?: Quoted;
  level?: string;
  duration?: Quoted;
  language?: Quoted;
  tuition?: Quoted;
  application_fee?: Quoted;
  min_grade?: Quoted;
  deadlines?: PageDeadline[] | null;
  tests?: PageTest[] | null;
  documents?: PageDocument[] | null;
}

export interface ChecklistItem {
  key: string;
  label: string;
  done: boolean;
  /** standard, page (from the confirmed details) or you. */
  source: "standard" | "page" | "you";
}

/** The student's score against a page's minimum. */
export interface TestCheck {
  test: string;
  required: string;
  yours: string;
  result: "met" | "below" | "planned" | "missing" | "unknown";
}

export interface ProgramView {
  program: CollegeProgram;
  checks: TestCheck[] | null;
  can_read: boolean;
  essays: EssaySummary[];
  letters: { id: number; recommender_id: number; name: string; status: LetterStatus; due: string }[];
  scholarships: Scholarship[];
  offer: Offer;
}

export type EssayKind = "sop" | "personal_statement" | "motivation_letter" | "essay";
/** Claude's work on an essay: "", working, ready or failed. */
export type EssayWork = "" | "working" | "ready" | "failed";

export interface EssayFact {
  key: string;
  topic: string;
  text: string;
}

export interface ReviewPoint {
  quote: string;
  comment: string;
  suggestion: string;
}

export interface EssayReview {
  summary?: string;
  strengths?: ReviewPoint[] | null;
  issues?: ReviewPoint[] | null;
  structure?: { item: string; status: "ok" | "weak" | "missing"; note: string }[] | null;
  words?: number;
}

export interface EssayDraft {
  paragraphs?: { text: string; uses: string[] }[] | null;
  missing?: string[] | null;
  words?: number;
}

export interface CollegeEssay {
  id: number;
  created_at: string;
  updated_at: string;
  program_id: number | null;
  kind: EssayKind;
  title: string;
  language: "en" | "de";
  prompt: string;
  word_limit: number;
  text: string;
  facts: EssayFact[];
  review_status: EssayWork;
  review_error: string;
  reviewed_at: string | null;
  review: EssayReview;
  review_stale: boolean;
  draft_status: EssayWork;
  draft_error: string;
  drafted_at: string | null;
  draft: EssayDraft;
}

export interface EssaySummary {
  id: number;
  updated_at: string;
  program_id: number | null;
  kind: EssayKind;
  title: string;
  language: string;
  word_limit: number;
  words: number;
  review_status: EssayWork;
  university: string;
  program: string;
}

export interface EssayView {
  essay: CollegeEssay;
  words: number;
  university: string;
  program: string;
  profile_facts: EssayFact[];
  can_help: boolean;
}

export interface EssayInput {
  program_id?: number;
  kind?: string;
  title?: string;
  language?: string;
  prompt?: string;
  word_limit?: number;
  text?: string;
  facts?: { topic: string; text: string }[];
}

export type LetterStatus = "to_ask" | "asked" | "agreed" | "submitted" | "declined";

export interface LetterRequest {
  id: number;
  updated_at: string;
  recommender_id: number;
  program_id: number;
  status: LetterStatus;
  status_at: string | null;
  due: string;
  notes: string;
  university: string;
  program: string;
  deadline: string;
}

export interface Recommender {
  id: number;
  name: string;
  email: string;
  title: string;
  organization: string;
  relation: string;
  notes: string;
  letters: LetterRequest[];
}

export interface ProgramInput {
  program?: string;
  level?: string;
  link?: string;
  deadline?: string;
  status?: string;
  notes?: string;
  tuition_year?: number;
  living_year?: number;
  cost_currency?: string;
  duration_months?: number;
  reply_by?: string;
  /** Numbers to empty: tuition_year, living_year, duration_months. */
  clear?: string[];
}

/** College batch 4: visa steps, scholarships, comparing offers. */

export interface VisaGuide {
  country: string;
  visa: string;
  links: { label: string; url: string }[];
  steps: { key: string; label: string; detail: string }[];
  notes: string[] | null;
}

export interface VisaView {
  country: string;
  guide: VisaGuide;
  /** false when the student's citizenship clearly means no visa (reason says why). */
  needed: boolean;
  reason: string;
  items: ChecklistItem[];
  updated_at: string | null;
}

export type ScholarshipStatus = "researching" | "applying" | "submitted" | "awarded" | "rejected";

export interface Scholarship {
  id: number;
  created_at: string;
  updated_at: string;
  program_id: number | null;
  name: string;
  provider: string;
  link: string;
  amount: number | null;
  currency: string;
  /** "year", "total" or "". */
  per: string;
  deadline: string;
  status: ScholarshipStatus;
  status_at: string | null;
  notes: string;
  /** The program's names, when it's tied to one. */
  university?: string;
  program?: string;
}

/** A program's costs for its whole length, in its own currency (never converted). */
export interface Offer {
  program_id: number;
  currency: string;
  months: number | null;
  tuition: number | null;
  living: number | null;
  /** Awarded scholarships tied to the program, in the same currency. */
  funding: number;
  net: number | null;
  /** Awarded scholarships not counted (another currency, no amount, or yearly without a length). */
  other: number[];
  /** What's missing for the totals: currency, tuition, living, duration. */
  missing: string[];
}

export interface CompareRow {
  program: CollegeProgram;
  offer: Offer;
  scholarships: Scholarship[];
}
