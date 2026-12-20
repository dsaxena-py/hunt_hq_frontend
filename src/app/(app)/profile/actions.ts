"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import { setOnboarded } from "@/lib/session";
import type {
  ActionResult,
  EducationLevel,
  Profile,
  RemotePreference,
  StartAvailability,
  WorkAuthorization,
} from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

function int(fd: FormData, k: string): number | null {
  const v = str(fd, k).replace(/[,\s$]/g, "");
  if (v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : NaN;
}

/** Lakhs ("12.5") as a yearly amount in rupees. */
function lakhs(fd: FormData, k: string): number | null {
  const v = str(fd, k).replace(/[,\s₹]/g, "").replace(/lpa$/i, "");
  if (v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100000) : NaN;
}

function yesNo(fd: FormData, k: string): boolean | null {
  const v = str(fd, k);
  return v === "yes" ? true : v === "no" ? false : null;
}

/** Splits "a, b\nc" into ["a", "b", "c"]. */
function list(fd: FormData, k: string): string[] {
  return str(fd, k)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function fieldsOf(fd: FormData): Record<string, string> {
  const fields: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$")) fields[k] = v;
  });
  return fields;
}

export async function saveProfile(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const years = int(fd, "years_experience");
  const salary = int(fd, "min_salary");
  if (Number.isNaN(years)) return { ok: false, error: "Years of experience must be a number", fields: fieldsOf(fd) };
  if (Number.isNaN(salary)) return { ok: false, error: "Expected salary must be a number", fields: fieldsOf(fd) };
  const notice = int(fd, "notice_period_days");
  const currentCTC = lakhs(fd, "current_ctc_lpa");
  const expectedCTC = lakhs(fd, "expected_ctc_lpa");
  if (Number.isNaN(currentCTC) || Number.isNaN(expectedCTC)) {
    return { ok: false, error: "CTC must be a number of lakhs, like 12.5", fields: fieldsOf(fd) };
  }

  const profile: Profile = {
    first_name: str(fd, "first_name"),
    last_name: str(fd, "last_name"),
    preferred_name: str(fd, "preferred_name"),
    pronouns: str(fd, "pronouns"),
    phone: str(fd, "phone"),
    address_line1: str(fd, "address_line1"),
    address_line2: str(fd, "address_line2"),
    city: str(fd, "city"),
    state: str(fd, "state"),
    postal_code: str(fd, "postal_code"),
    country: str(fd, "country"),
    date_of_birth: str(fd, "date_of_birth"),
    citizenship: str(fd, "citizenship"),
    education_level: str(fd, "education_level") as EducationLevel,
    start_availability: str(fd, "start_availability") as StartAvailability,
    gender: str(fd, "gender"),
    ethnicity: str(fd, "ethnicity"),
    veteran: str(fd, "veteran"),
    disability: str(fd, "disability"),
    linkedin_url: str(fd, "linkedin_url"),
    github_url: str(fd, "github_url"),
    portfolio_url: str(fd, "portfolio_url"),
    current_title: str(fd, "current_title"),
    current_company: str(fd, "current_company"),
    years_experience: years,
    work_authorization: str(fd, "work_authorization") as WorkAuthorization,
    needs_sponsorship: yesNo(fd, "needs_sponsorship"),
    willing_to_relocate: yesNo(fd, "willing_to_relocate"),
    target_titles: list(fd, "target_titles"),
    target_locations: list(fd, "target_locations"),
    remote_preference: str(fd, "remote_preference") as RemotePreference,
    min_salary: salary,
    salary_currency: str(fd, "salary_currency") || "USD",
    notice_period_days: Number.isNaN(notice) ? null : notice,
    serving_notice: yesNo(fd, "serving_notice"),
    last_working_day: str(fd, "last_working_day"),
    current_ctc: currentCTC,
    expected_ctc: expectedCTC,
  };
  try {
    await api.updateProfile(profile);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields: fieldsOf(fd) };
  }
  refresh();
  return { ok: true, message: "Profile saved" };
}

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export async function uploadResume(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose a PDF or DOCX file" };
  if (file.size > MAX_RESUME_BYTES) return { ok: false, error: "Resume must be 5 MB or smaller" };
  if (!/\.(pdf|docx)$/i.test(file.name)) return { ok: false, error: "Resume must be a PDF or DOCX file" };
  try {
    await api.uploadResume(file);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  await setOnboarded(true);
  refresh();
  return { ok: true, message: "Resume uploaded" };
}

export async function removeResume(): Promise<ActionResult> {
  try {
    await api.deleteResume();
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  // Without a resume the proxy sends the user back to /welcome to add one.
  await setOnboarded(false);
  refresh();
  return { ok: true };
}

export async function readResumeAgain(): Promise<ActionResult> {
  try {
    await api.readResumeAgain();
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true };
}

function checkFile(file: FormDataEntryValue | null): string | null {
  if (!(file instanceof File) || file.size === 0) return "Choose a PDF or DOCX file";
  if (file.size > MAX_RESUME_BYTES) return "Resume must be 5 MB or smaller";
  if (!/\.(pdf|docx)$/i.test(file.name)) return "Resume must be a PDF or DOCX file";
  return null;
}

/** Adds another resume (multipart "file" and "name"). */
export async function addResume(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const file = fd.get("file");
  const bad = checkFile(file);
  if (bad) return { ok: false, error: bad, fields: { name: str(fd, "name") } };
  try {
    await api.addResume(file as File, str(fd, "name"));
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields: { name: str(fd, "name") } };
  }
  await setOnboarded(true);
  refresh();
  return { ok: true, message: "Resume added. It's being read now." };
}

/** Uploads a new file for one resume. */
export async function replaceResume(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const file = fd.get("file");
  const bad = checkFile(file);
  if (bad) return { ok: false, error: bad };
  try {
    await api.replaceResume(id, file as File);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: "New file uploaded" };
}

export async function renameResume(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await api.updateResume(id, { name: str(fd, "name") });
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true };
}

export async function makeDefaultResume(id: number): Promise<ActionResult> {
  try {
    await api.updateResume(id, { is_default: true });
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true };
}

/** Removes one resume; without any left, onboarding asks for one again. */
export async function removeOneResume(id: number): Promise<ActionResult> {
  let left = 0;
  try {
    await api.removeResumeById(id);
    left = (await api.listResumes()).resumes.length;
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  if (left === 0) await setOnboarded(false);
  refresh();
  return { ok: true };
}

export async function readOneResumeAgain(id: number): Promise<ActionResult> {
  try {
    await api.readResumeById(id);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true };
}

/** Max photo upload the browser sends; it shrinks pictures before sending, so this is only a guard. */
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export async function uploadAvatar(fd: FormData): Promise<ActionResult> {
  const file = fd.get("file");
  if (!(file instanceof Blob) || file.size === 0) return { ok: false, error: "Choose a photo to upload." };
  if (file.size > MAX_AVATAR_BYTES) return { ok: false, error: "That photo is over 5 MB." };
  try {
    await api.uploadAvatar(file);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: "Photo updated." };
}

export async function removeAvatar(): Promise<ActionResult> {
  try {
    await api.deleteAvatar();
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: "Photo removed." };
}
