import type { SearchQueryInput } from "./api";
import type { WorkSite } from "./types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

const units: Record<string, number> = { "": 1, k: 1_000, l: 100_000, lpa: 100_000, lakh: 100_000, lakhs: 100_000, cr: 10_000_000 };

/** Reads "120,000", "$120k", "120000" or "12 LPA" (lakhs) as a yearly amount. */
function money(v: string): number | null | typeof NaN {
  const s = v.replace(/[\s,$£€₹]/g, "").toLowerCase();
  if (s === "") return null;
  const m = /^(\d+(?:\.\d+)?)(k|lpa|lakhs?|l|cr)?$/.exec(s);
  if (!m) return NaN;
  return Math.round(Number(m[1]) * units[m[2] ?? ""]);
}

/** Builds a search from the search form, or returns an error message. */
export function searchInputFrom(fd: FormData): SearchQueryInput | string {
  const min = money(str(fd, "salary_min"));
  const max = money(str(fd, "salary_max"));
  if (Number.isNaN(min) || Number.isNaN(max)) return "Salary must be a number, like 120000, 120k or 12 LPA";
  return {
    role: str(fd, "role"),
    location: str(fd, "location"),
    work_site: (str(fd, "work_site") || "any") as WorkSite,
    salary_min: min,
    salary_max: max,
    salary_required: fd.get("salary_required") === "on",
    employment_types: fd.getAll("employment_types").map(String).join(","),
    job_requirements: str(fd, "experience"),
    country: str(fd, "country").toLowerCase() || "us",
    date_posted: (str(fd, "date_posted") || "3days") as never,
    num_pages: 1,
    // Only sent when the form offers a choice; 0 means the default resume.
    ...(fd.has("resume_id") ? { resume_id: Number(str(fd, "resume_id")) || 0 } : {}),
  };
}
