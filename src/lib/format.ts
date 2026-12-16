import type { Job } from "./types";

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
