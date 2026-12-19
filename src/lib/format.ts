import type { Job, Outcome } from "./types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const isIndia = (country?: string | null) => (country ?? "").toLowerCase() === "in";

/** "$120k", or for India "₹12L" (lakhs) and "₹1.2Cr" (crores). */
function short(n: number, country?: string | null) {
  if (isIndia(country)) {
    if (n >= 10_000_000) return `₹${+(n / 10_000_000).toFixed(1)}Cr`;
    if (n >= 100_000) return `₹${+(n / 100_000).toFixed(1)}L`;
    return rupees.format(n);
  }
  return n >= 1000 ? `$${Math.round(n / 1000)}k` : money.format(n);
}

const periods: Record<string, string> = { YEAR: "/yr", MONTH: "/mo", WEEK: "/wk", DAY: "/day", HOUR: "/hr" };

export function formatSalary(job: Pick<Job, "salary_min" | "salary_max" | "salary_period" | "country">): string | null {
  const { salary_min: min, salary_max: max, country } = job;
  if (min == null && max == null) return null;
  const per = periods[job.salary_period ?? ""] ?? "";
  if (min != null && max != null && min !== max) return `${short(min, country)}–${short(max, country)}${per}`;
  return `${short((min ?? max)!, country)}${per}`;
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

/** "on Dec 24". */
export function formatDay(iso?: string | null): string {
  if (!iso) return "";
  return `on ${new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

/**
 * The notice period a posting asks for (India): "Immediate joiners" or
 * "Notice up to 30 days". Null when the posting doesn't say.
 */
export function noticeLabel(days?: number | null): string | null {
  if (days == null) return null;
  if (days === 0) return "Immediate joiners";
  return `Notice up to ${days} days`;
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

/** A search's yearly salary filter, e.g. "$120k–$180k", "₹12L+", "up to $90k". */
export function formatSalaryRange(min: number | null, max: number | null, country?: string): string | null {
  if (min != null && max != null) return `${short(min, country)}–${short(max, country)}`;
  if (min != null) return `${short(min, country)}+`;
  if (max != null) return `up to ${short(max, country)}`;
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

/** A country's English name from its two-letter code ("DE" → "Germany"); the code when unknown. */
export function countryName(code?: string): string {
  if (!code) return "";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

/** "Aug 29, 2026", read as a plain date (no time zone shift). */
export function formatPlainDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** A yearly amount in a currency: "$150,000", "₹32,00,000". */
export function formatMoney(n: number, currency: string): string {
  const cur = (currency || "USD").toUpperCase();
  try {
    return new Intl.NumberFormat(cur === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: cur,
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${cur} ${Math.round(n).toLocaleString("en-US")}`;
  }
}

/** Offer priorities the backend accepts, with labels. */
export const OFFER_PRIORITIES: Record<string, string> = {
  base: "Higher base salary",
  bonus: "Bonus",
  equity: "Equity",
  sign_on: "Sign-on bonus",
  remote: "Remote or hybrid work",
  start_date: "Start date",
  title: "Title or level",
  pto: "Time off",
  growth: "Learning and growth",
  visa: "Visa sponsorship",
  relocation: "Relocation support",
  notice_buyout: "Notice period buyout",
};
