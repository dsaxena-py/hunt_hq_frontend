"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import type { ActionResult } from "@/lib/types";

/** Asks for a longer free trial. */
export async function requestTrialExtension(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const reason = String(fd.get("reason") ?? "").trim();
  if (reason.length > 1000) return { ok: false, error: "Keep the note under 1000 characters", fields: { reason } };
  try {
    await api.requestTrialExtension(reason);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields: { reason } };
  }
  refresh();
  return { ok: true, message: "Request sent. We'll reply soon." };
}

/** Admin: approves (adding days) or declines a request. */
export async function decideTrialRequest(
  id: number,
  decision: "approve" | "decline",
  _prev: ActionResult | null,
  fd: FormData,
): Promise<ActionResult> {
  if (!Number.isInteger(id) || id <= 0) return { ok: false, error: "Invalid request" };
  const days = Number(fd.get("days") ?? 0);
  const response = String(fd.get("response") ?? "").trim();
  if (decision === "approve" && (!Number.isInteger(days) || days < 1 || days > 90)) {
    return { ok: false, error: "Choose 1 to 90 days" };
  }
  try {
    await api.decideTrialRequest(id, { decision, days: decision === "approve" ? days : undefined, response });
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: decision === "approve" ? `Extended by ${days} days` : "Declined" };
}
