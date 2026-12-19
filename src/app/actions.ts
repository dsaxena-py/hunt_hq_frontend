"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import { searchInputFrom } from "@/lib/search-input";
import type { ActionResult, JobStatus, ReviewSelection } from "@/lib/types";

// These actions call the backend with the signed-in user's session token
// (src/lib/api.ts). The backend checks it on every request; without a valid
// session the user is sent to /signin.

/** Turns a backend error into a form message. Redirects and bugs are rethrown. */
function fail(err: unknown): ActionResult {
  return { ok: false, error: api.apiErrorMessage(err) };
}

const statuses: JobStatus[] = ["new", "saved", "ready", "applied", "skipped"];

export async function setJobStatus(id: number, status: JobStatus): Promise<ActionResult> {
  if (!Number.isInteger(id) || !statuses.includes(status)) return { ok: false, error: "Invalid request" };
  try {
    await api.updateJob(id, { status });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Like fail, but returns the submitted values so the form keeps them. */
function failForm(err: unknown, fd: FormData): ActionResult {
  const fields: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$")) fields[k] = v;
  });
  return { ...(fail(err) as { ok: false; error: string }), fields };
}

export async function addSearchQuery(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const input = searchInputFrom(fd);
    if (typeof input === "string") throw new api.ApiError(input, 400);
    await api.createSearchQuery(input);
  } catch (err) {
    return failForm(err, fd);
  }
  refresh();
  return { ok: true, message: "Search added" };
}

export async function setSearchQueryEnabled(id: number, enabled: boolean): Promise<ActionResult> {
  try {
    await api.updateSearchQuery(id, { enabled });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Picks the resume a search's jobs use (0 for the default). */
export async function setSearchResume(id: number, resumeId: number): Promise<ActionResult> {
  if (!Number.isInteger(id) || !Number.isInteger(resumeId) || resumeId < 0) return { ok: false, error: "Invalid request" };
  try {
    await api.updateSearchQuery(id, { resume_id: resumeId });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true, message: "Saved. Match scores are being updated." };
}

export async function removeSearchQuery(id: number): Promise<ActionResult> {
  try {
    await api.deleteSearchQuery(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function addWorkdayCompany(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await api.createWorkdayCompany({
      name: str(fd, "name"),
      careers_url: str(fd, "careers_url"),
      search_text: str(fd, "search_text"),
      enabled: true,
    });
  } catch (err) {
    return failForm(err, fd);
  }
  refresh();
  return { ok: true, message: "Company added" };
}

export async function setWorkdayCompanyEnabled(id: number, enabled: boolean): Promise<ActionResult> {
  try {
    await api.updateWorkdayCompany(id, { enabled });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function removeWorkdayCompany(id: number): Promise<ActionResult> {
  try {
    await api.deleteWorkdayCompany(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function checkResume(jobId: number): Promise<ActionResult> {
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request" };
  try {
    await api.startResumeReview(jobId);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function saveResumeChoices(jobId: number, selection: ReviewSelection): Promise<ActionResult> {
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request" };
  try {
    await api.saveReviewSelection(jobId, {
      add_skills: (selection.add_skills ?? []).map(String).slice(0, 25),
      remove_skills: (selection.remove_skills ?? []).map(String).slice(0, 200),
      bullet_ids: (selection.bullet_ids ?? []).map(String).slice(0, 50),
      use_summary: Boolean(selection.use_summary),
    });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true, message: "Saved" };
}
