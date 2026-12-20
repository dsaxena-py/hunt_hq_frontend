"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import type { ActionResult, ChecklistItem, ProgramInput } from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const fail = (err: unknown): ActionResult => ({ ok: false, error: api.apiErrorMessage(err) });

/** Saves a country's visa steps: ticks and the student's own items. */
export async function saveVisaSteps(country: string, items: Pick<ChecklistItem, "key" | "label" | "done" | "source">[]): Promise<ActionResult> {
  if (typeof country !== "string" || !/^[A-Za-z]{2}$/.test(country) || !Array.isArray(items)) return { ok: false, error: "Invalid request" };
  const clean = items.slice(0, 60).map((i) => ({
    key: String(i.key ?? ""),
    label: String(i.label ?? "").slice(0, 200),
    done: Boolean(i.done),
    source: i.source === "you" ? "you" : "standard",
  }));
  try {
    await api.saveVisa(country, clean);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

const scholarshipKeys = ["name", "provider", "link", "amount", "currency", "per", "deadline", "status", "notes", "program_id"] as const;

function scholarshipBody(fd: FormData): api.ScholarshipBody {
  const body: api.ScholarshipBody = { clear: [] };
  for (const k of ["name", "provider", "link", "currency", "per", "deadline", "notes"] as const) {
    if (fd.has(k)) body[k] = str(fd, k);
  }
  if (fd.has("status")) body.status = str(fd, "status") as api.ScholarshipBody["status"];
  if (fd.has("amount")) {
    const a = str(fd, "amount").replace(/[,\s]/g, "");
    if (a === "") body.clear!.push("amount");
    else body.amount = Number(a);
  }
  // 0 unties it from a program.
  if (fd.has("program_id")) body.program_id = Number(str(fd, "program_id") || 0);
  return body;
}

const fieldsOf = (fd: FormData) => Object.fromEntries(scholarshipKeys.map((k) => [k, str(fd, k)]));

export async function addScholarship(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const body = scholarshipBody(fd);
  if (body.amount !== undefined && !Number.isFinite(body.amount)) return { ok: false, error: "Enter the amount as a number.", fields: fieldsOf(fd) };
  try {
    await api.addScholarship(body);
  } catch (err) {
    return { ...fail(err), fields: fieldsOf(fd) } as ActionResult;
  }
  refresh();
  return { ok: true, message: "Added." };
}

export async function updateScholarship(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  if (!Number.isInteger(id)) return { ok: false, error: "Invalid request" };
  const body = scholarshipBody(fd);
  if (body.amount !== undefined && !Number.isFinite(body.amount)) return { ok: false, error: "Enter the amount as a number.", fields: fieldsOf(fd) };
  try {
    await api.updateScholarship(id, body);
  } catch (err) {
    return { ...fail(err), fields: fieldsOf(fd) } as ActionResult;
  }
  refresh();
  return { ok: true, message: "Saved." };
}

/** Changes only the status (the list's quick select). */
export async function setScholarshipStatus(id: number, status: string): Promise<ActionResult> {
  if (!Number.isInteger(id) || typeof status !== "string") return { ok: false, error: "Invalid request" };
  try {
    await api.updateScholarship(id, { status: status as api.ScholarshipBody["status"] });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function removeScholarship(id: number): Promise<ActionResult> {
  try {
    await api.deleteScholarship(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Saves a program's costs, length and reply-by date. Empty numbers are cleared. */
export async function saveProgramCosts(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  if (!Number.isInteger(id)) return { ok: false, error: "Invalid request" };
  const fields = Object.fromEntries(["tuition_year", "living_year", "cost_currency", "duration_months", "reply_by"].map((k) => [k, str(fd, k)]));
  const body: ProgramInput = { cost_currency: fields.cost_currency, reply_by: fields.reply_by, clear: [] };
  for (const k of ["tuition_year", "living_year", "duration_months"] as const) {
    const v = fields[k].replace(/[,\s]/g, "");
    if (v === "") {
      body.clear!.push(k);
      continue;
    }
    const n = Number(v);
    if (!Number.isInteger(n)) return { ok: false, error: "Enter whole numbers, like 24000.", fields };
    body[k] = n;
  }
  try {
    await api.updateProgram(id, body);
  } catch (err) {
    return { ...fail(err), fields } as ActionResult;
  }
  refresh();
  return { ok: true, message: "Saved." };
}
