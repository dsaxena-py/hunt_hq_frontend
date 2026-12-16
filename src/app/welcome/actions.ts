"use server";

import { redirect } from "next/navigation";

import * as api from "@/lib/api";
import { searchInputFrom } from "@/lib/search-input";
import { setOnboarded } from "@/lib/session";
import type { ActionResult } from "@/lib/types";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

/** Step 1: the resume. Once it's in, the rest of the app opens up. */
export async function uploadFirstResume(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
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
  redirect("/welcome");
}

/** Step 2: the first search. It's saved and a fetch starts right away. */
export async function createFirstSearch(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const input = searchInputFrom(fd);
  const fields: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$")) fields[k] = v;
  });
  fields.employment_types = fd.getAll("employment_types").map(String).join(",");
  if (typeof input === "string") return { ok: false, error: input, fields };
  try {
    await api.createSearchQuery(input);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields };
  }
  try {
    await api.startFetch();
  } catch (err) {
    // The search is saved; it runs tomorrow morning even if this fetch can't start.
    api.apiErrorMessage(err);
  }
  await setOnboarded(true);
  redirect("/?fetching=1");
}

/** Skips the first search. Only once a resume is uploaded. */
export async function finishOnboarding(): Promise<ActionResult> {
  try {
    const { resume } = await api.getProfile();
    if (!resume) return { ok: false, error: "Upload your resume first" };
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  await setOnboarded(true);
  redirect("/");
}
