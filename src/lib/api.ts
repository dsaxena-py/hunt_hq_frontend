import "server-only";

import { headers as nextHeaders } from "next/headers";
import { redirect } from "next/navigation";

import { getSessionToken } from "./session";
import type {
  AdminRegionRequest,
  AdminTrialRequest,
  Preferences,
  PromoCode,
  RegionInfo,
  RegionRequestState,
  Alert,
  InterviewPrepResponse,
  Outcome,
  Freshness,
  ReplyStats,
  ReplyCompanies,
  OfferState,
  OfferInput,
  OfferResult,
  Report,
  VisaData,
  WatchedCompany,
  AutoApplyOptions,
  ResumeChoice,
  Application,
  ApplicationsResponse,
  FetchRun,
  HiddenCompany,
  Job,
  Profile,
  ProfileResponse,
  BillingState,
  CollegeProfile,
  CollegeProgram,
  Mode,
  PlanID,
  ProgramInput,
  ProgramView,
  CollegeEssay,
  EssayInput,
  EssaySummary,
  EssayView,
  LetterRequest,
  Recommender,
  CompareRow,
  Scholarship,
  VisaView,
  ChecklistItem,
  UniversityHit,
  UniversityView,
  CourseView,
  Region,
  Resume,
  ResumeReviewResponse,
  ResumeSummary,
  SavedAnswer,
  EmailList,
  H1BEmployer,
  H1BWage,
  MockInterview,
  OPTJob,
  OPTKind,
  OPTPlan,
  OPTResult,
  FollowUpDue,
  FollowUpState,
  ReplyInfo,
  ReplyAnswer,
  ReviewSelection,
  SearchQuery,
  TrialExtensionRequest,
  User,
  WorkdayCompany,
} from "./types";

/**
 * Client for the Hunt HQ backend. Runs only on the server: the session token
 * lives in an httpOnly cookie and never reaches browser code.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Per-field messages, when the backend sends them. */
    readonly fields?: Record<string, string>,
    /** Machine-readable reason, e.g. "plan_limit" (402: the plan doesn't allow it). */
    readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** The error's message if it's an ApiError; anything else (including Next.js redirects) is rethrown. */
export function apiErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  throw err;
}

function baseURL() {
  const base = process.env.HUNT_API_URL;
  if (!base) {
    throw new ApiError("HUNT_API_URL is not set. Add it to .env.local, e.g. HUNT_API_URL=http://localhost:8080", 0);
  }
  return base.replace(/\/+$/, "");
}

type RequestOptions = RequestInit & {
  /** Send the signed-in user's session token (default true). */
  auth?: boolean;
};

/**
 * The visitor's IP address. Heroku's router appends the address it saw to
 * X-Forwarded-For, so the last entry is the real one (earlier entries can be
 * set by the visitor).
 */
export function visitorIP(h: Headers): string | undefined {
  const cf = h.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const forwarded = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return forwarded?.at(-1) || h.get("x-real-ip")?.trim() || undefined;
}

async function request<T>(path: string, { auth = true, ...init }: RequestOptions = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");

  // The backend picks the user's market (US, India) from it, and rate-limits
  // sign-ins by it rather than by this server's address.
  const ip = visitorIP(await nextHeaders());
  if (ip) headers.set("X-Client-IP", ip);
  let token: string | undefined;
  if (auth) {
    token = await getSessionToken();
    if (!token) redirect("/signin");
    headers.set("Authorization", `Bearer ${token}`);
  } else if (ip) {
    headers.set("X-Forwarded-For", ip);
  }
  // Read after cookies/headers so pages calling the API are never prerendered.
  const base = baseURL();

  let res: Response;
  try {
    res = await fetch(`${base}/api/v1${path}`, { ...init, headers, cache: "no-store" });
  } catch {
    throw new ApiError(`Can't reach the Hunt HQ backend at ${base}. Is it running?`, 0);
  }
  if (res.status === 401 && auth) {
    // Session expired or revoked.
    redirect("/signin?expired=1");
  }
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(body?.error ?? `Backend returned HTTP ${res.status}`, res.status, body?.fields, body?.code);
  }
  return body as T;
}

export interface Session {
  token: string;
  expires_at: string;
  user: User;
  has_resume: boolean;
  /** Has what the user's mode asks for first (a resume, or a College profile). */
  onboarded?: boolean;
}

export const signUp = (body: { email: string; password: string; first_name: string; last_name: string; mode: Mode }) =>
  request<Session>("/auth/signup", { method: "POST", body: JSON.stringify(body), auth: false });
export const signIn = (body: { email: string; password: string }) =>
  request<Session>("/auth/signin", { method: "POST", body: JSON.stringify(body), auth: false });
export const signOut = () => request<void>("/auth/signout", { method: "POST" });
/** Emails a reset link if an account has this address; answers the same either way. */
export const forgotPassword = (email: string) =>
  request<{ ok: boolean }>("/auth/password/forgot", { method: "POST", body: JSON.stringify({ email }), auth: false });
/** Throws an ApiError with status 410 when the link is invalid, used or expired. */
export const checkPasswordReset = (token: string) =>
  request<void>("/auth/password/check", { method: "POST", body: JSON.stringify({ token }), auth: false });
/** Sets a new password, signs out every other session and returns a new one. */
export const resetPassword = (body: { token: string; password: string }) =>
  request<Session>("/auth/password/reset", { method: "POST", body: JSON.stringify(body), auth: false });
/** Deletes the account and all its data. 403 when the password is wrong. */
export const deleteAccount = (password: string) =>
  request<void>("/account", { method: "DELETE", body: JSON.stringify({ password }) });
/** Sets the profile picture (the backend crops it square and re-encodes it as a small JPEG). */
export const uploadAvatar = (file: Blob) => {
  const fd = new FormData();
  fd.set("file", file, "avatar.jpg");
  return request<{ avatar_at: number }>("/profile/avatar", { method: "PUT", body: fd });
};
export const deleteAvatar = () => request<void>("/profile/avatar", { method: "DELETE" });
/** The profile picture's bytes for the /avatar route, or null when there is none or no session. */
export async function fetchAvatar(): Promise<Response | null> {
  const token = await getSessionToken();
  if (!token) return null;
  const res = await fetch(`${baseURL()}/api/v1/profile/avatar`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);
  return res?.ok ? res : null;
}
export const getMe = () => request<{ user: User; has_resume: boolean; onboarded?: boolean }>("/auth/me");

export const getProfile = () => request<ProfileResponse>("/profile");

// College hunt.
export const setMode = (mode: Mode) =>
  request<{ mode: Mode; onboarded: boolean }>("/account/mode", { method: "PATCH", body: JSON.stringify({ mode }) });
export const getCollegeProfile = () => request<{ profile: CollegeProfile; ready: boolean }>("/college/profile");
export const saveCollegeProfile = (body: CollegeProfile) =>
  request<{ profile: CollegeProfile; ready: boolean }>("/college/profile", { method: "PUT", body: JSON.stringify(body) });
/** Searches the directory in any of the countries (all six when none) and ranks universities with courses in the fields first. */
export function searchUniversities(q: string, countries: string[] = [], fields: string[] = []) {
  const sp = new URLSearchParams({ q });
  for (const c of countries) sp.append("country", c);
  for (const f of fields) sp.append("field", f);
  return request<{ universities: UniversityHit[] }>(`/universities?${sp}`);
}
/** A university and its courses; opening it starts reading its course list when that's due. */
export function getUniversity(id: number, filter: { q?: string; level?: string; fields?: string[] } = {}) {
  const sp = new URLSearchParams();
  if (filter.q) sp.set("q", filter.q);
  if (filter.level) sp.set("level", filter.level);
  for (const f of filter.fields ?? []) sp.append("field", f);
  return request<UniversityView>(`/universities/${id}?${sp}`);
}
export const readUniversityCourses = (id: number) => request<UniversityView>(`/universities/${id}/courses/read`, { method: "POST" });
/** A course and what its page states; opening it starts reading the page when that's due. */
export const getCourse = (id: number) => request<CourseView>(`/courses/${id}`);
export const readCoursePage = (id: number) => request<CourseView>(`/courses/${id}/read`, { method: "POST" });
export const addCourse = (id: number) => request<{ program: CollegeProgram }>(`/courses/${id}/add`, { method: "POST" });
export const addDegree = (id: number) => request<{ program: CollegeProgram }>(`/degrees/${id}/add`, { method: "POST" });
export const listPrograms = () => request<{ programs: CollegeProgram[] }>("/college/programs");
export const addProgram = (body: ProgramInput & { university_id?: number; university?: string; country?: string }) =>
  request<{ program: CollegeProgram }>("/college/programs", { method: "POST", body: JSON.stringify(body) });
export const updateProgram = (id: number, body: ProgramInput) =>
  request<{ program: CollegeProgram }>(`/college/programs/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteProgram = (id: number) => request<void>(`/college/programs/${id}`, { method: "DELETE" });
export const getProgram = (id: number) => request<ProgramView>(`/college/programs/${id}`);
export const addProgramFromLink = (link: string) =>
  request<{ program: CollegeProgram }>("/college/programs/from-link", { method: "POST", body: JSON.stringify({ link }) });
export const readProgramPage = (id: number) => request<{ program: CollegeProgram }>(`/college/programs/${id}/read`, { method: "POST" });
export const confirmProgramDetails = (id: number, body: { program?: string; level?: string; deadline?: string }) =>
  request<{ program: CollegeProgram }>(`/college/programs/${id}/confirm`, { method: "POST", body: JSON.stringify(body) });
export const listEssays = () => request<{ essays: EssaySummary[]; can_help: boolean }>("/college/essays");
export const addEssay = (body: EssayInput) => request<{ essay: CollegeEssay }>("/college/essays", { method: "POST", body: JSON.stringify(body) });
export const getEssay = (id: number) => request<EssayView>(`/college/essays/${id}`);
export const updateEssay = (id: number, body: EssayInput) =>
  request<EssayView>(`/college/essays/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteEssay = (id: number) => request<void>(`/college/essays/${id}`, { method: "DELETE" });
export const reviewEssay = (id: number) => request<EssayView>(`/college/essays/${id}/review`, { method: "POST" });
export const draftEssay = (id: number) => request<EssayView>(`/college/essays/${id}/draft`, { method: "POST" });
export const listLetters = () => request<{ recommenders: Recommender[] }>("/college/letters");
export const addRecommender = (body: Partial<Omit<Recommender, "id" | "letters">>) =>
  request<{ recommender: Recommender }>("/college/recommenders", { method: "POST", body: JSON.stringify(body) });
export const updateRecommender = (id: number, body: Partial<Omit<Recommender, "id" | "letters">>) =>
  request<{ recommender: Recommender }>(`/college/recommenders/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteRecommender = (id: number) => request<void>(`/college/recommenders/${id}`, { method: "DELETE" });
export const addLetter = (body: { recommender_id: number; program_id: number; due?: string }) =>
  request<{ letter: LetterRequest }>("/college/letters", { method: "POST", body: JSON.stringify(body) });
export const updateLetter = (id: number, body: { status?: string; due?: string; notes?: string }) =>
  request<{ letter: LetterRequest }>(`/college/letters/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteLetter = (id: number) => request<void>(`/college/letters/${id}`, { method: "DELETE" });
export const saveChecklist = (id: number, items: Partial<ChecklistItem>[]) =>
  request<{ program: CollegeProgram }>(`/college/programs/${id}/checklist`, { method: "PUT", body: JSON.stringify({ items }) });

// Plans and billing (Stripe). The backend makes the Stripe pages; the browser only follows their links.
export const getBilling = () => request<BillingState>("/billing");
/** What a promo code gives; throws an ApiError (404) with the reason when it can't be used. */
export const checkPromo = (code: string) =>
  request<{ code: string; trial_days: number }>(`/billing/promo?code=${encodeURIComponent(code)}`);
export const startCheckout = (body: { region: Region; plan: PlanID; months: number; promo?: string }) =>
  request<{ url: string }>("/billing/checkout", { method: "POST", body: JSON.stringify(body) });
export const openBillingPortal = () => request<{ url: string }>("/billing/portal", { method: "POST" });
export const changePlan = (body: { plan: PlanID; months: number }) =>
  request<void>("/billing/change", { method: "POST", body: JSON.stringify(body) });
export const updateProfile = (body: Profile) =>
  request<ProfileResponse>("/profile", { method: "PUT", body: JSON.stringify(body) });
export const uploadResume = (file: File) => {
  const fd = new FormData();
  fd.set("file", file);
  return request<{ resume: Resume }>("/profile/resume", { method: "PUT", body: fd });
};
export const deleteResume = () => request<void>("/profile/resume", { method: "DELETE" });
export const readResumeAgain = () => request<{ resume: Resume }>("/profile/resume/read", { method: "POST" });

export const listResumes = () => request<{ resumes: ResumeSummary[]; max: number }>("/resumes");
export const addResume = (file: File, name: string) => {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("name", name);
  return request<{ resume: Resume }>("/resumes", { method: "POST", body: fd });
};
export const replaceResume = (id: number, file: File) => {
  const fd = new FormData();
  fd.set("file", file);
  return request<{ resume: Resume }>(`/resumes/${id}`, { method: "PUT", body: fd });
};
export const updateResume = (id: number, body: { name?: string; is_default?: boolean }) =>
  request<{ resumes: ResumeSummary[] }>(`/resumes/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const removeResumeById = (id: number) => request<void>(`/resumes/${id}`, { method: "DELETE" });
export const readResumeById = (id: number) => request<{ resume: Resume }>(`/resumes/${id}/read`, { method: "POST" });

export const listAnswers = () => request<{ answers: SavedAnswer[]; max: number }>("/answers");
export const saveAnswer = (body: { question: string; answer: string }) =>
  request<SavedAnswer>("/answers", { method: "POST", body: JSON.stringify(body) });
export const updateAnswer = (id: number, body: { question?: string; answer?: string }) =>
  request<SavedAnswer>(`/answers/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteAnswer = (id: number) => request<void>(`/answers/${id}`, { method: "DELETE" });

export const listFollowUps = () => request<{ followups: FollowUpDue[] }>("/followups");
export const getFollowUp = (jobId: number) => request<FollowUpState>(`/jobs/${jobId}/follow-up`);
export const markFollowedUp = (jobId: number) => request<FollowUpState>(`/jobs/${jobId}/follow-up`, { method: "POST" });
/** What a "did they reply?" link is about (no session; the link is signed). */
export const getReplyInfo = (q: { u: string; j: string; t: string }) =>
  request<ReplyInfo>(`/email/reply?${new URLSearchParams(q)}`, { auth: false });
export const answerReply = (body: { u: string; j: string; t: string; answer: ReplyAnswer }) =>
  request<ReplyInfo>("/email/reply", { method: "POST", body: JSON.stringify(body), auth: false });

/** Raw response for streaming a file from the backend to the browser. */
async function download(path: string): Promise<Response> {
  const token = await getSessionToken();
  if (!token) redirect("/signin");
  return fetch(`${baseURL()}/api/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
}

export const downloadResume = (id?: number) => download(id ? `/resumes/${id}/file` : "/profile/resume");
export const downloadTailoredResume = (jobId: number) => download(`/jobs/${jobId}/resume.pdf`);

export const getResumeReview = (jobId: number) => request<ResumeReviewResponse>(`/jobs/${jobId}/resume-review`);
export const startResumeReview = (jobId: number) =>
  request<ResumeReviewResponse>(`/jobs/${jobId}/resume-review`, { method: "POST" });
export const saveReviewSelection = (jobId: number, body: ReviewSelection) =>
  request<ResumeReviewResponse>(`/jobs/${jobId}/resume-review/selection`, { method: "PUT", body: JSON.stringify(body) });

export interface JobFilters {
  status?: string;
  route?: string;
  work_site?: string;
  q?: string;
  /** likely: the posting or the employer's filings point to sponsorship; open: the posting doesn't rule it out. */
  visa?: "likely" | "open" | "";
  /** "1": only jobs that may be exempt from the H-1B cap. */
  cap_exempt?: "1" | "";
  /** any, or one outcome. */
  outcome?: string;
  /** match: best match first; updated: last changed first. Default: newest posting first. */
  sort?: "match" | "updated" | "";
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

export const getOPT = () => request<{ plan: OPTPlan | null; result: OPTResult | null }>("/opt");
export const saveOPT = (body: { kind: OPTKind; start_date: string; end_date: string; jobs: OPTJob[] }) =>
  request<{ plan: OPTPlan; result: OPTResult }>("/opt", { method: "PUT", body: JSON.stringify(body) });
export const deleteOPT = () => request<void>("/opt", { method: "DELETE" });

export const searchH1BEmployers = (q: string) =>
  request<{ loaded: boolean; employers: H1BEmployer[] }>(`/h1b/employers?${new URLSearchParams({ q })}`);
export const getH1BWages = (key: string, title = "") =>
  request<{ employer: H1BEmployer; titles: H1BWage[]; all: H1BWage | null }>(
    `/h1b/wages?${new URLSearchParams(title ? { key, title } : { key })}`,
  );

export const listMockInterviews = (jobId: number) =>
  request<{ ai_enabled: boolean; sessions: MockInterview[] }>(`/jobs/${jobId}/mock-interviews`);
export const startMockInterview = (jobId: number) =>
  request<MockInterview>(`/jobs/${jobId}/mock-interviews`, { method: "POST" });
export const getMockInterview = (id: number) => request<MockInterview>(`/mock-interviews/${id}`);
export const answerMockInterview = (id: number, body: { index: number; answer?: string; skip?: boolean }) =>
  request<MockInterview>(`/mock-interviews/${id}/answer`, { method: "POST", body: JSON.stringify(body) });
export const deleteMockInterview = (id: number) => request<void>(`/mock-interviews/${id}`, { method: "DELETE" });

export const getPreferences = () => request<Preferences>("/preferences");
export const updatePreferences = (body: { digest_email?: boolean; checkin_email?: boolean; deadline_email?: boolean; hide_staffing?: boolean }) =>
  request<Preferences>("/preferences", { method: "PATCH", body: JSON.stringify(body) });
export const hideCompany = (body: { name?: string; job_id?: number }) =>
  request<HiddenCompany>("/hidden-companies", { method: "POST", body: JSON.stringify(body) });
export const unhideCompany = (id: number) => request<void>(`/hidden-companies/${id}`, { method: "DELETE" });
/**
 * Turns an email off with the token from its unsubscribe link (no session):
 * the daily email, or the "did they reply?" email when list is "checkin".
 */
export const unsubscribeEmail = (token: string, list: EmailList = "digest") =>
  request<{ unsubscribed: boolean }>(
    `/email/unsubscribe?${new URLSearchParams(list === "checkin" ? { t: token, list } : { t: token })}`,
    { method: "POST", auth: false },
  );

export type { EmailList } from "./types";

export const updateJob = (id: number, body: { status?: string; outcome?: Outcome; no_reply?: boolean }) =>
  request<Job>(`/jobs/${id}`, { method: "PATCH", body: JSON.stringify(body) });

/** Reads the job's board (at most every few hours) and says whether it's still open. */
export const getFreshness = (id: number) =>
  request<{ freshness: Freshness | null; replies: ReplyStats | null }>(`/jobs/${id}/freshness`);
export const listReplyCompanies = (q = "", limit = 50) =>
  request<ReplyCompanies>(`/companies/replies?${new URLSearchParams({ q, limit: String(limit) })}`);

export const getOffer = (jobId: number) => request<OfferState>(`/jobs/${jobId}/offer`);
export const saveOffer = (jobId: number, body: OfferInput) =>
  request<OfferState>(`/jobs/${jobId}/offer`, { method: "PUT", body: JSON.stringify(body) });
export const startOfferPlan = (jobId: number) => request<OfferState>(`/jobs/${jobId}/offer/plan`, { method: "POST" });
export const setOfferResult = (jobId: number, body: { result: OfferResult; final_base: number }) =>
  request<OfferState>(`/jobs/${jobId}/offer`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteOffer = (jobId: number) => request<void>(`/jobs/${jobId}/offer`, { method: "DELETE" });

export const listSearchQueries = () => request<{ search_queries: SearchQuery[] }>("/search-queries");
/** Search fields the backend accepts; clear_* removes a salary bound. */
export type SearchQueryInput = Partial<Omit<SearchQuery, "id" | "query">> & {
  clear_salary_min?: boolean;
  clear_salary_max?: boolean;
};
export const createSearchQuery = (body: SearchQueryInput) =>
  request<SearchQuery>("/search-queries", { method: "POST", body: JSON.stringify(body) });
export const updateSearchQuery = (id: number, body: SearchQueryInput) =>
  request<SearchQuery>(`/search-queries/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteSearchQuery = (id: number) => request<void>(`/search-queries/${id}`, { method: "DELETE" });

export const listWorkdayCompanies = () => request<{ workday_companies: WorkdayCompany[] }>("/workday-companies");
export const createWorkdayCompany = (body: Partial<WorkdayCompany>) =>
  request<WorkdayCompany>("/workday-companies", { method: "POST", body: JSON.stringify(body) });
export const updateWorkdayCompany = (id: number, body: Partial<WorkdayCompany>) =>
  request<WorkdayCompany>(`/workday-companies/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteWorkdayCompany = (id: number) => request<void>(`/workday-companies/${id}`, { method: "DELETE" });

export const listFetchRuns = (limit = 10) =>
  request<{ fetch_runs: FetchRun[]; next_run_at?: string }>(`/fetch-runs?limit=${limit}`);

export const listApplications = () => request<ApplicationsResponse>("/applications");
export const getApplication = (id: number) => request<Application>(`/applications/${id}`);
export const prepareApplications = (jobIds?: number[]) =>
  request<{ queued: number; message?: string }>("/applications/prepare", {
    method: "POST",
    body: JSON.stringify(jobIds?.length ? { job_ids: jobIds } : {}),
  });
export const updateApplication = (
  id: number,
  body: { answers?: { id: string; value: string }[]; cover_letter?: string },
) => request<Application>(`/applications/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const approveApplications = (body: { ids?: number[]; all_ready?: boolean; resume?: ResumeChoice }) =>
  request<{ approved: number; skipped: number }>("/applications/approve", {
    method: "POST",
    body: JSON.stringify(body),
  });
export const deleteApplication = (id: number) => request<void>(`/applications/${id}`, { method: "DELETE" });

export const getExtensionStatus = () => request<{ connected: boolean; last_used_at: string | null }>("/extension");
export const connectExtension = () => request<{ token: string }>("/extension/token", { method: "POST" });
export const disconnectExtension = () => request<void>("/extension/token", { method: "DELETE" });
export const getAutoApplyOptions = (jobId: number) => request<AutoApplyOptions>(`/jobs/${jobId}/auto-apply`);
export const autoApply = (jobId: number, resume: ResumeChoice) =>
  request<Application>(`/jobs/${jobId}/auto-apply`, { method: "POST", body: JSON.stringify({ resume }) });

export const requestTrialExtension = (reason: string) =>
  request<unknown>("/trial/extension", { method: "POST", body: JSON.stringify({ reason }) });
// Markets: the visitor's (before sign-in), and requests to open in more countries.
export const getVisitorRegion = () => request<RegionInfo>("/region", { auth: false });
export const getRegionRequest = () => request<RegionRequestState>("/region-request");
export const requestRegion = (body: { country?: string; note?: string }) =>
  request<RegionRequestState>("/region-request", { method: "POST", body: JSON.stringify(body) });
export const listRegionRequests = () =>
  request<{ requests: AdminRegionRequest[]; countries: { country: string; count: number }[] }>("/admin/region-requests");

// Promo codes (admins).
export const listPromoCodes = () => request<{ promo_codes: PromoCode[] }>("/admin/promo-codes");
export const createPromoCode = (body: { code: string; trial_days: number; max_uses: number; expires_at: string; note: string }) =>
  request<PromoCode>("/admin/promo-codes", { method: "POST", body: JSON.stringify(body) });
export const setPromoCodeActive = (id: number, active: boolean) =>
  request<PromoCode>(`/admin/promo-codes/${id}`, { method: "PATCH", body: JSON.stringify({ active }) });

export const listTrialRequests = (status: "pending" | "decided") =>
  request<{ requests: AdminTrialRequest[] }>(`/admin/trial-requests?status=${status}`);
export const decideTrialRequest = (id: number, body: { decision: "approve" | "decline"; days?: number; response?: string }) =>
  request<TrialExtensionRequest>(`/admin/trial-requests/${id}`, { method: "POST", body: JSON.stringify(body) });

export const getVisaData = () => request<VisaData>("/visa-data");

export const listWatchlist = () => request<{ watchlist: WatchedCompany[]; max: number }>("/watchlist");
export type WatchInput = { link?: string; name?: string; keywords?: string; location?: string; enabled?: boolean };
export const createWatch = (body: WatchInput) =>
  request<WatchedCompany>("/watchlist", { method: "POST", body: JSON.stringify(body) });
export const updateWatch = (id: number, body: WatchInput) =>
  request<WatchedCompany>(`/watchlist/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteWatch = (id: number) => request<void>(`/watchlist/${id}`, { method: "DELETE" });
export const checkWatch = (id: number) =>
  request<{ new: number; watch: WatchedCompany }>(`/watchlist/${id}/check`, { method: "POST" });

export const listAlerts = (limit = 12) => request<{ alerts: Alert[]; unread: number }>(`/alerts?limit=${limit}`);
export const markAlertsRead = (ids?: number[]) =>
  request<void>("/alerts/read", { method: "POST", body: JSON.stringify({ ids: ids ?? [] }) });

export const getInterviewPrep = (jobId: number) => request<InterviewPrepResponse>(`/jobs/${jobId}/interview-prep`);
export const startInterviewPrep = (jobId: number) =>
  request<InterviewPrepResponse>(`/jobs/${jobId}/interview-prep`, { method: "POST" });

export const getReport = (weeksAgo = 0) =>
  request<{ report: Report; time_zone: string }>(`/report?weeks_ago=${weeksAgo}`);

// College batch 4.
export const listVisas = () => request<{ citizenship: string; countries: VisaView[]; others: string[] }>("/college/visas");
export const getVisa = (country: string) => request<{ citizenship: string; visa: VisaView }>(`/college/visas/${encodeURIComponent(country)}`);
export const saveVisa = (country: string, items: { key: string; label: string; done: boolean; source: string }[]) =>
  request<{ visa: VisaView }>(`/college/visas/${encodeURIComponent(country)}`, { method: "PUT", body: JSON.stringify({ items }) });
export type ScholarshipBody = Partial<Pick<Scholarship, "program_id" | "name" | "provider" | "link" | "amount" | "currency" | "per" | "deadline" | "status" | "notes">> & {
  clear?: string[];
};
export const listScholarships = () => request<{ scholarships: Scholarship[] }>("/college/scholarships");
export const addScholarship = (body: ScholarshipBody) =>
  request<{ scholarship: Scholarship }>("/college/scholarships", { method: "POST", body: JSON.stringify(body) });
export const updateScholarship = (id: number, body: ScholarshipBody) =>
  request<{ scholarship: Scholarship }>(`/college/scholarships/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteScholarship = (id: number) => request<void>(`/college/scholarships/${id}`, { method: "DELETE" });
export const compareOffers = (ids?: number[]) =>
  request<{ programs: CompareRow[]; others: { id: number; university: string; program: string; status: string }[]; max: number }>(
    `/college/compare${ids && ids.length ? `?ids=${ids.join(",")}` : ""}`,
  );
