"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import type { ActionResult, Outcome } from "@/lib/types";

function fail(err: unknown): ActionResult {
  return { ok: false, error: api.apiErrorMessage(err) };
}

const outcomes: Outcome[] = ["", "replied", "interview", "offer", "rejected"];

/** Records what happened after applying (and marks the job applied). */
export async function setJobOutcome(id: number, outcome: Outcome): Promise<ActionResult> {
  if (!Number.isInteger(id) || !outcomes.includes(outcome)) return { ok: false, error: "Invalid request" };
  try {
    await api.updateJob(id, { outcome });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Adds a company to the watchlist from a careers-page link. */
export async function addWatch(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const fields = { link: str(fd, "link"), name: str(fd, "name"), keywords: str(fd, "keywords"), location: str(fd, "location") };
  if (!fields.link) return { ok: false, error: "Paste the company's careers page link", fields };
  let w;
  try {
    w = await api.createWatch({
      link: fields.link,
      name: fields.name || undefined,
      keywords: fields.keywords,
      location: fields.location,
    });
  } catch (err) {
    return { ...(fail(err) as { ok: false; error: string }), fields };
  }
  refresh();
  const n = w.openings;
  return {
    ok: true,
    message: `Watching ${w.name}: ${n} matching opening${n === 1 ? "" : "s"} now. We'll tell you about new ones.`,
  };
}

export async function updateWatch(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const fields = { name: str(fd, "name"), keywords: str(fd, "keywords"), location: str(fd, "location") };
  try {
    await api.updateWatch(id, fields);
  } catch (err) {
    return { ...(fail(err) as { ok: false; error: string }), fields };
  }
  refresh();
  return { ok: true, message: "Saved" };
}

export async function setWatchEnabled(id: number, enabled: boolean): Promise<ActionResult> {
  try {
    await api.updateWatch(id, { enabled });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function removeWatch(id: number): Promise<ActionResult> {
  try {
    await api.deleteWatch(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function checkWatchNow(id: number): Promise<ActionResult> {
  let res;
  try {
    res = await api.checkWatch(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  if (res.watch.last_error) return { ok: false, error: res.watch.last_error };
  return { ok: true, message: res.new ? `${res.new} new` : "Nothing new" };
}

/** Marks alerts read (all of them without ids). */
export async function readAlerts(ids?: number[]): Promise<ActionResult> {
  try {
    await api.markAlertsRead(ids);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function startInterviewPrep(jobId: number): Promise<ActionResult> {
  try {
    await api.startInterviewPrep(jobId);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}
