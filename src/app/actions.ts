"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import type { ActionResult, JobStatus } from "@/lib/types";

// Every request, including these actions, passes the dashboard password
// check in src/proxy.ts when DASHBOARD_PASSWORD is set.

function fail(err: unknown): ActionResult {
  return { ok: false, error: err instanceof Error ? err.message : "Something went wrong" };
}

const statuses: JobStatus[] = ["new", "ready", "applied", "skipped"];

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
    await api.createSearchQuery({
      query: str(fd, "query"),
      country: str(fd, "country") || "us",
      date_posted: (str(fd, "date_posted") || "3days") as never,
      remote_only: fd.get("remote_only") === "on",
      num_pages: Number(str(fd, "num_pages") || 1),
    });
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

export async function fetchNow(): Promise<ActionResult> {
  try {
    await api.startFetch();
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true, message: "Fetching jobs… this takes a few seconds per search." };
}
