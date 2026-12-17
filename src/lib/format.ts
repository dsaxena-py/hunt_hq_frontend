import type { Job, Outcome } from "./types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function short(n: number) {
  return n >= 1000 ? `$${Math.round(n / 1000)}k` : money.format(n);
}

const periods: Record<string, string> = { YEAR: "/yr", MONTH: "/mo", WEEK: "/wk", DAY: "/day", HOUR: "/hr" };

export function formatSalary(job: Pick<Job, "salary_min" | "salary_max" | "salary_period">): string | null {
  const { salary_min: min, salary_max: max } = job;
  if (min == null && max == null) return null;
  const per = periods[job.salary_period ?? ""] ?? "";
  if (min != null && max != null && min !== max) return `${short(min)}–${short(max)}${per}`;
  return `${short((min ?? max)!)}${per}`;
}

/** "today", "yesterday", "3 days ago", or a date for anything older than a month. */
export function formatPosted(iso?: string, now = new Date()): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const days = Math.floor((now.getTime() - d.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatDateTime(iso?: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

const atsNames: Record<string, string> = {
  greenhouse: "Greenhouse",
  lever: "Lever",
  ashby: "Ashby",
  workday: "Workday",
  smartrecruiters: "SmartRecruiters",
  icims: "iCIMS",
  linkedin: "LinkedIn",
  indeed: "Indeed",
  glassdoor: "Glassdoor",
  monster: "Monster",
  ziprecruiter: "ZipRecruiter",
  other: "Company site",
};

export const atsLabel = (ats: string) => atsNames[ats] ?? ats;

const workSiteLabels: Record<string, string> = { remote: "Remote", hybrid: "Hybrid", onsite: "On-site" };

/** "Remote", "Hybrid", "On-site", or null. */
export function formatWorkSite(site?: string): string | null {
  return (site && workSiteLabels[site]) || null;
}

/** A search's yearly salary filter, e.g. "$120k–$180k", "$120k+", "up to $90k". */
export function formatSalaryRange(min: number | null, max: number | null): string | null {
  if (min != null && max != null) return `${short(min)}–${short(max)}`;
  if (min != null) return `${short(min)}+`;
  if (max != null) return `up to ${short(max)}`;
  return null;
}

const typeLabels: Record<string, string> = {
  FULLTIME: "Full-time",
  CONTRACTOR: "Contract",
  PARTTIME: "Part-time",
  INTERN: "Internship",
};
const experienceLabels: Record<string, string> = {
  no_experience: "No experience",
  under_3_years_experience: "Under 3 years",
  more_than_3_years_experience: "3+ years",
  no_degree: "No degree needed",
};

export function formatEmploymentTypes(v: string): string | null {
  const parts = v.split(",").filter(Boolean).map((t) => typeLabels[t] ?? t);
  return parts.length ? parts.join(", ") : null;
}

export function formatExperience(v: string): string | null {
  const parts = v.split(",").filter(Boolean).map((t) => experienceLabels[t] ?? t);
  return parts.length ? parts.join(", ") : null;
}

export const outcomeOptions: { value: Outcome; label: string }[] = [
  { value: "", label: "Waiting" },
  { value: "replied", label: "Replied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

export const outcomeLabel = (o: Outcome) => outcomeOptions.find((x) => x.value === o)?.label ?? "Waiting";
