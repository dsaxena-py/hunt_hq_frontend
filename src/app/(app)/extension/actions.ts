"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import type { ActionResult, ResumeChoice } from "@/lib/types";
import { EXTENSION } from "@/lib/features";

/**
 * Creates a token for the browser extension. The page hands it to the
 * extension through its bridge script; it is never shown to the user.
 */
export async function createExtensionToken(): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  try {
    const { token } = await api.connectExtension();
    return { ok: true, token };
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
}

/** Called after the extension took the token, so the page shows it connected. */
export async function extensionConnected(): Promise<void> {
  refresh();
}

export async function disconnectExtension(): Promise<ActionResult> {
  try {
    await api.disconnectExtension();
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: "Disconnected" };
}

const choices: ResumeChoice[] = ["uploaded", "tailored"];

/** Queues one job for the extension, with the chosen resume. */
export async function autoApplyJob(jobId: number, resume: ResumeChoice): Promise<ActionResult> {
  if (!EXTENSION) return { ok: false, error: "Auto apply is off for now." };
  if (!Number.isInteger(jobId) || jobId <= 0 || !choices.includes(resume)) return { ok: false, error: "Invalid request" };
  let app;
  try {
    app = await api.autoApply(jobId, resume);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  const message =
    app.status === "approved"
      ? "Queued. The extension will open the form and send it."
      : app.status === "needs_review"
        ? "Some questions need your answers before it can be sent."
        : "Preparing the application. It's sent as soon as it's ready.";
  return { ok: true, message };
}
