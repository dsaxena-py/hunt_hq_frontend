"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import * as api from "@/lib/api";
import type { ActionResult, ResumeChoice } from "@/lib/types";
import { EXTENSION } from "@/lib/features";

function fail(err: unknown): ActionResult {
  return { ok: false, error: api.apiErrorMessage(err) };
}

const validId = (id: number) => Number.isInteger(id) && id > 0;

/** Prepares every auto-apply job that doesn't have an application yet, or the given jobs. */
export async function prepareApplications(jobIds?: number[]): Promise<ActionResult> {
  if (jobIds && !jobIds.every(validId)) return { ok: false, error: "Invalid request" };
  let res;
  try {
    res = await api.prepareApplications(jobIds);
  } catch (err) {
    return fail(err);
  }
  refresh();
  if (res.queued === 0) return { ok: true, message: res.message ?? "Nothing to prepare." };
  return { ok: true, message: `Preparing ${res.queued} application${res.queued === 1 ? "" : "s"}…` };
}

/**
 * The one tap: approves every ready application for the extension to send.
 * With "tailored", jobs that have a tailored resume use it.
 */
export async function approveAllReady(resume: ResumeChoice = "uploaded"): Promise<ActionResult> {
  if (!EXTENSION) return { ok: false, error: "Auto apply is off for now." };
  if (resume !== "uploaded" && resume !== "tailored") return { ok: false, error: "Invalid request" };
  let res;
  try {
    res = await api.approveApplications({ all_ready: true, resume });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true, message: `Queued ${res.approved} for the extension.` };
}

export async function discardApplication(id: number): Promise<ActionResult> {
  if (!validId(id)) return { ok: false, error: "Invalid request" };
  try {
    await api.deleteApplication(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  redirect("/apply");
}

/**
 * Saves the review form. Fields are named "a:<question id>"; multi-select
 * checkboxes repeat the name. With intent=approve it approves afterwards.
 */
export async function saveApplication(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  if (!validId(id)) return { ok: false, error: "Invalid request" };
  const values = new Map<string, string[]>();
  for (const [k, v] of fd.entries()) {
    if (!k.startsWith("a:") || typeof v !== "string") continue;
    const qid = k.slice(2);
    values.set(qid, [...(values.get(qid) ?? []), v]);
  }
  // Unchecked multi-selects send nothing; the form lists every question it shows.
  for (const qid of fd.getAll("$q").map(String)) if (!values.has(qid)) values.set(qid, []);
  // Send only what changed, so untouched answers keep their source (profile, Claude).
  const answers = [...values]
    .map(([qid, vs]) => ({ id: qid, value: vs.filter(Boolean).join("\n") }))
    .filter((a) => a.value.trim() !== String(fd.get(`$orig:${a.id}`) ?? "").trim());
  const coverLetter = fd.get("cover_letter");
  let app;
  try {
    app = await api.updateApplication(id, {
      answers,
      ...(typeof coverLetter === "string" ? { cover_letter: coverLetter } : {}),
    });
  } catch (err) {
    if (err instanceof api.ApiError && err.fields) {
      return { ok: false, error: err.message, fields: err.fields };
    }
    return fail(err);
  }
  if (fd.get("intent") === "approve" && EXTENSION) {
    if (app.status !== "ready") {
      refresh();
      return { ok: false, error: "Saved, but some required answers are still missing." };
    }
    try {
      await api.approveApplications({ ids: [id] });
    } catch (err) {
      return fail(err);
    }
    refresh();
    redirect("/apply");
  }
  refresh();
  return { ok: true, message: app.status === "ready" ? (EXTENSION ? "Saved. Ready to approve." : "Saved. Ready to use.") : "Saved." };
}
