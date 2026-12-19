"use client";

import { useActionState, useState, useTransition } from "react";

import { Briefcase, Building2, ChevronDown, Globe2, House, MapPin, Shuffle } from "lucide-react";

import { addWorkdayCompany, setSearchResume } from "@/app/actions";
import type { ActionResult, ResumeSummary } from "@/lib/types";

import { buttonClass, inputClass } from "./ui";

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return state.ok ? (
    <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
      {state.message}
    </p>
  ) : (
    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
      {state.error}
    </p>
  );
}

/**
 * Values to show after a submit. React resets forms after an action; on
 * failure the action returns what was submitted so nothing is lost.
 */
function submitted(state: ActionResult | null): Record<string, string> {
  return state && !state.ok ? (state.fields ?? {}) : {};
}

const label = "mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400";
const submit = buttonClass.primary;

const pill =
  "inline-flex h-9 cursor-pointer select-none items-center gap-1.5 rounded-full border border-neutral-200 bg-white/70 px-3.5 text-sm text-neutral-600 transition peer-checked:border-neutral-900 peer-checked:bg-neutral-900 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-neutral-900 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300 dark:peer-checked:border-neutral-100 dark:peer-checked:bg-neutral-100 dark:peer-checked:text-neutral-900";

const workSites = [
  { value: "any", label: "Any", icon: Globe2 },
  { value: "remote", label: "Remote", icon: House },
  { value: "hybrid", label: "Hybrid", icon: Shuffle },
  { value: "onsite", label: "On-site", icon: Building2 },
];

const employmentTypes = [
  { value: "FULLTIME", label: "Full-time" },
  { value: "CONTRACTOR", label: "Contract" },
  { value: "PARTTIME", label: "Part-time" },
  { value: "INTERN", label: "Internship" },
];

export interface SearchDefaults {
  role?: string;
  location?: string;
  work_site?: string;
  salary_min?: string;
  salary_max?: string;
  country?: string;
}

/**
 * The search form: role, location, work site, salary and more. Used on the
 * Searches page and in onboarding, with different actions.
 */
export function SearchForm({
  action: serverAction,
  defaults = {},
  submitLabel = "Add search",
  pendingLabel = "Adding…",
  secondary,
  resumes = [],
}: {
  action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>;
  /** The user's resumes; with more than one, the form asks which this search uses. */
  resumes?: ResumeSummary[];
  defaults?: SearchDefaults;
  submitLabel?: string;
  pendingLabel?: string;
  secondary?: React.ReactNode;
}) {
  const [state, action, pending] = useActionState(serverAction, null);
  const f: Record<string, string> = { ...(defaults as Record<string, string>), ...submitted(state) };
  const failed = state && !state.ok;
  const types = failed ? (f.employment_types ?? "").split(",") : ["FULLTIME"];
  // Re-mount so selects show `f` too (React resets them to their first value).
  return (
    <form key={JSON.stringify(f)} action={action} className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_11rem]">
        <div>
          <label htmlFor="role" className={label}>
            Job role
          </label>
          <div className="relative">
            <Briefcase className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" aria-hidden />
            <input id="role" name="role" required maxLength={120} defaultValue={f.role} placeholder="Growth engineer" className={`${inputClass} pl-10`} />
          </div>
        </div>
        <div>
          <label htmlFor="location" className={label}>
            Location
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" aria-hidden />
            <input
              id="location"
              name="location"
              maxLength={120}
              defaultValue={f.location}
              placeholder="New York or Bengaluru (or leave empty)"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>
        <div>
          <span className={label}>Country</span>
          {/* The backend searches the user's own market whatever is sent. */}
          <input type="hidden" name="country" value={f.country || "us"} />
          <p id="country" className={`${inputClass} flex items-center text-neutral-600 dark:text-neutral-400`}>
            {f.country === "in" ? "India" : "United States"}
          </p>
        </div>
      </div>

      <fieldset>
        <legend className={label}>Work site</legend>
        <div className="flex flex-wrap gap-2">
          {workSites.map(({ value, label: l, icon: Icon }) => (
            <label key={value}>
              <input type="radio" name="work_site" value={value} defaultChecked={(f.work_site || "any") === value} className="peer sr-only" />
              <span className={pill}>
                <Icon className="size-3.5" aria-hidden />
                {l}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <legend className={label}>Salary per year, in the country&apos;s currency</legend>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-neutral-400">Min</span>
          <input name="salary_min" inputMode="numeric" aria-label="Minimum salary per year" defaultValue={f.salary_min} placeholder="100k or 12 LPA" className={`${inputClass} pl-12`} />
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-neutral-400">Max</span>
          <input name="salary_max" inputMode="numeric" aria-label="Maximum salary per year" defaultValue={f.salary_max} placeholder="Any" className={`${inputClass} pl-12`} />
        </div>
        <label className="flex h-11 items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
          <input type="checkbox" name="salary_required" defaultChecked={f.salary_required === "on"} className="size-4" />
          Only jobs that list a salary
        </label>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <fieldset>
          <legend className={label}>Job type</legend>
          <div className="flex flex-wrap gap-2">
            {employmentTypes.map(({ value, label: l }) => (
              <label key={value}>
                <input type="checkbox" name="employment_types" value={value} defaultChecked={types.includes(value)} className="peer sr-only" />
                <span className={pill}>{l}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:w-56">
          <label htmlFor="experience" className={label}>
            Experience
          </label>
          <select id="experience" name="experience" defaultValue={f.experience ?? ""} className={inputClass}>
            <option value="">Any</option>
            <option value="no_experience">No experience</option>
            <option value="under_3_years_experience">Under 3 years</option>
            <option value="more_than_3_years_experience">3 years or more</option>
            <option value="no_degree">No degree needed</option>
          </select>
        </div>
      </div>

      {resumes.length > 1 && (
        <div className="sm:w-80">
          <label htmlFor="resume_id" className={label}>
            Resume for this search
          </label>
          <select id="resume_id" name="resume_id" defaultValue={f.resume_id ?? "0"} className={inputClass}>
            {resumes.map((r) => (
              <option key={r.id} value={r.is_default ? "0" : String(r.id)}>
                {r.name || r.file_name}
                {r.is_default ? " (default)" : ""}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-neutral-500">Match scores, resume checks and applications for its jobs use this resume.</p>
        </div>
      )}

      <details className="group rounded-2xl border border-neutral-200 px-4 py-3 open:pb-4 dark:border-neutral-800">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-neutral-700 dark:text-neutral-300">
          More options
          <ChevronDown className="size-4 transition group-open:rotate-180" aria-hidden />
        </summary>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="date_posted" className={label}>
              Posted within
            </label>
            <select
              id="date_posted"
              name="date_posted"
              defaultValue={f.date_posted === "month" ? "all" : (f.date_posted ?? "3days")}
              className={inputClass}
            >
              <option value="today">Today</option>
              <option value="3days">3 days</option>
              <option value="week">A week</option>
              <option value="all">10 days</option>
            </select>
          </div>
        </div>
        <p className="mt-2 text-xs text-neutral-500">Hunt HQ keeps jobs for 10 days after they&apos;re posted.</p>
      </details>

      <p className="text-xs leading-relaxed text-neutral-500">
        Salary filters use the pay listed in each posting (hourly and monthly pay are converted to yearly). Hybrid and on-site
        are worked out from the posting’s text, so a few may be missed.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={submit}>
          {pending && <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
          {pending ? pendingLabel : submitLabel}
        </button>
        {secondary}
        <Result state={state} />
      </div>
    </form>
  );
}

export function WorkdayCompanyForm() {
  const [state, action, pending] = useActionState(addWorkdayCompany, null);
  const f = submitted(state);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="name" className={label}>
            Company
          </label>
          <input id="name" name="name" required defaultValue={f.name} placeholder="NVIDIA" className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="careers_url" className={label}>
            Workday careers page
          </label>
          <input
            id="careers_url"
            name="careers_url"
            type="url"
            required
            defaultValue={f.careers_url}
            placeholder="https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite"
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="search_text" className={label}>
          Keywords (optional)
        </label>
        <input
          id="search_text"
          name="search_text"
          defaultValue={f.search_text}
          placeholder="growth"
          className={inputClass}
        />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={submit}>
          {pending ? "Adding…" : "Add company"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

/** Changes which resume a saved search's jobs use. */
export function SearchResumeSelect({
  searchId,
  resumeId,
  resumes,
}: {
  searchId: number;
  resumeId: number | null;
  resumes: ResumeSummary[];
}) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const current = resumes.some((r) => r.id === resumeId && !r.is_default) ? String(resumeId) : "0";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Resume for this search"
        defaultValue={current}
        disabled={pending}
        onChange={(e) => {
          const id = Number(e.target.value);
          start(async () => setResult(await setSearchResume(searchId, id)));
        }}
        className="h-8 rounded-full border border-neutral-200 bg-white/70 pr-8 pl-3 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300"
      >
        {resumes.map((r) => (
          <option key={r.id} value={r.is_default ? "0" : String(r.id)}>
            Resume: {r.name || r.file_name}
            {r.is_default ? " (default)" : ""}
          </option>
        ))}
      </select>
      {result && !result.ok && (
        <span role="alert" className="text-xs text-red-600 dark:text-red-400">
          {result.error}
        </span>
      )}
    </div>
  );
}
