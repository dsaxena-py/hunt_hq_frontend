"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import type { EmailList } from "@/lib/api";
import type { ActionResult, H1BEmployer, OPTJob, OPTKind, Outcome, ReplyAnswer } from "@/lib/types";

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

/** Pipeline columns: saved, applied (waiting), then each outcome. */
export type PipelineColumn = "saved" | "applied" | "replied" | "interview" | "offer" | "rejected";
const columns: PipelineColumn[] = ["saved", "applied", "replied", "interview", "offer", "rejected"];

/** Moves a job to a pipeline column. */
export async function moveJob(id: number, column: PipelineColumn): Promise<ActionResult> {
  if (!Number.isInteger(id) || !columns.includes(column)) return { ok: false, error: "Invalid request" };
  try {
    if (column === "saved") await api.updateJob(id, { status: "saved" });
    else if (column === "applied") await api.updateJob(id, { status: "applied", outcome: "" });
    else await api.updateJob(id, { outcome: column });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Hides a job's company from the board. */
export async function hideJobCompany(jobId: number): Promise<ActionResult> {
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request" };
  try {
    const h = await api.hideCompany({ job_id: jobId });
    refresh();
    return { ok: true, message: `Jobs from ${h.name} are hidden` };
  } catch (err) {
    return fail(err);
  }
}

/** Hides a company by name (from the settings form). */
export async function hideCompanyByName(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const name = str(fd, "name");
  if (!name) return { ok: false, error: "Enter a company name", fields: { name } };
  try {
    await api.hideCompany({ name });
  } catch (err) {
    return { ...(fail(err) as { ok: false; error: string }), fields: { name } };
  }
  refresh();
  return { ok: true, message: `${name} is hidden` };
}

export async function unhideCompany(id: number): Promise<ActionResult> {
  if (!Number.isInteger(id)) return { ok: false, error: "Invalid request" };
  try {
    await api.unhideCompany(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export type PreferenceKey = "digest_email" | "checkin_email" | "deadline_email" | "hide_staffing";

/** Turns an email or hiding staffing agencies on or off. */
export async function setPreference(key: PreferenceKey, on: boolean): Promise<ActionResult> {
  if (key !== "digest_email" && key !== "checkin_email" && key !== "deadline_email" && key !== "hide_staffing") {
    return { ok: false, error: "Invalid request" };
  }
  try {
    await api.updatePreferences({ [key]: Boolean(on) });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Unsubscribes from an email with the link's token (no session needed). */
export async function unsubscribe(token: string, list: EmailList = "digest"): Promise<ActionResult> {
  const name = list === "checkin" ? "the “did they reply?” emails" : list === "deadlines" ? "deadline reminders" : "the daily email";
  if (typeof token !== "string" || token.length < 32 || token.length > 128 || (list !== "digest" && list !== "checkin" && list !== "deadlines")) {
    const where = list === "deadlines" ? "your profile" : "the Searches page";
    return { ok: false, error: `This unsubscribe link isn't valid. Turn off ${name} on ${where} instead.` };
  }
  try {
    await api.unsubscribeEmail(token, list);
  } catch (err) {
    return fail(err);
  }
  return { ok: true, message: `You won't get ${name} anymore.` };
}

/** Saves an answer to the answer bank (replacing the answer to the same question). */
export async function saveToAnswerBank(question: string, answer: string): Promise<ActionResult> {
  if (typeof question !== "string" || typeof answer !== "string" || !question.trim() || !answer.trim()) {
    return { ok: false, error: "Write an answer first" };
  }
  try {
    await api.saveAnswer({ question: question.trim(), answer: answer.trim() });
  } catch (err) {
    return fail(err);
  }
  return { ok: true, message: "Saved to your answer bank" };
}

/** The answer bank page's form: add an answer. */
export async function addBankAnswer(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const question = str(fd, "question");
  const answer = str(fd, "answer");
  try {
    await api.saveAnswer({ question, answer });
  } catch (err) {
    return { ...fail(err), fields: { question, answer } } as ActionResult;
  }
  refresh();
  return { ok: true, message: "Saved" };
}

export async function editBankAnswer(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  if (!Number.isInteger(id)) return { ok: false, error: "Invalid request" };
  const question = str(fd, "question");
  const answer = str(fd, "answer");
  try {
    await api.updateAnswer(id, { question, answer });
  } catch (err) {
    return { ...fail(err), fields: { question, answer } } as ActionResult;
  }
  refresh();
  return { ok: true, message: "Saved" };
}

export async function deleteBankAnswer(id: number): Promise<ActionResult> {
  if (!Number.isInteger(id)) return { ok: false, error: "Invalid request" };
  try {
    await api.deleteAnswer(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Records that the user sent a follow-up for a job. */
export async function markFollowedUp(jobId: number): Promise<ActionResult> {
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request" };
  try {
    await api.markFollowedUp(jobId);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true, message: "Marked as sent. We'll remind you again in a week if there's still no reply." };
}

const replyAnswers: ReplyAnswer[] = ["replied", "interview", "offer", "rejected", "no_reply"];

/** Saves an answer from a "did they reply?" email link (no session needed). */
export async function answerReplyCheck(link: { u: string; j: string; t: string }, answer: ReplyAnswer): Promise<ActionResult> {
  if (!replyAnswers.includes(answer) || ![link.u, link.j, link.t].every((v) => typeof v === "string" && v.length <= 64)) {
    return { ok: false, error: "Invalid request" };
  }
  try {
    await api.answerReply({ u: link.u, j: link.j, t: link.t, answer });
  } catch (err) {
    return fail(err);
  }
  return { ok: true };
}

const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Saves the OPT counter's details. */
export async function saveOPTPlan(body: { kind: OPTKind; start_date: string; end_date: string; jobs: OPTJob[] }): Promise<ActionResult> {
  if (
    !body ||
    (body.kind !== "opt" && body.kind !== "stem") ||
    !isDate(body.start_date) ||
    !isDate(body.end_date) ||
    !Array.isArray(body.jobs) ||
    body.jobs.length > 30 ||
    !body.jobs.every((j) => typeof j.employer === "string" && isDate(j.start) && (j.end === "" || isDate(j.end)))
  ) {
    return { ok: false, error: "Fill in the dates (and each work period's start)." };
  }
  try {
    await api.saveOPT({
      kind: body.kind,
      start_date: body.start_date,
      end_date: body.end_date,
      jobs: body.jobs.map((j) => ({ employer: j.employer.slice(0, 120), start: j.start, end: j.end })),
    });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true, message: "Saved" };
}

export async function deleteOPTPlan(): Promise<ActionResult> {
  try {
    await api.deleteOPT();
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Finds employers in the H-1B data by name (the salary lookup). */
export async function findH1BEmployers(q: string): Promise<{ loaded: boolean; employers: H1BEmployer[] } | { error: string }> {
  if (typeof q !== "string" || q.trim().length < 2 || q.length > 100) return { loaded: true, employers: [] };
  try {
    return await api.searchH1BEmployers(q.trim());
  } catch (err) {
    return { error: api.apiErrorMessage(err) };
  }
}

/** An employer's H-1B pay by title (the salary lookup). */
export async function h1bWages(key: string, title: string) {
  if (typeof key !== "string" || !key || key.length > 200 || typeof title !== "string" || title.length > 120) {
    return { error: "Pick an employer" };
  }
  try {
    return await api.getH1BWages(key, title.trim());
  } catch (err) {
    return { error: api.apiErrorMessage(err) };
  }
}

/** Starts a mock interview for a job and opens it. */
export async function startMock(jobId: number): Promise<ActionResult> {
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request" };
  try {
    await api.startMockInterview(jobId);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Answers (or skips) a mock interview's current question. */
export async function answerMock(id: number, index: number, answer: string, skip: boolean): Promise<ActionResult> {
  if (!Number.isInteger(id) || !Number.isInteger(index) || typeof answer !== "string" || answer.length > 5000) {
    return { ok: false, error: "Keep answers under 5,000 characters." };
  }
  try {
    await api.answerMockInterview(id, skip ? { index, skip: true } : { index, answer });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function deleteMock(id: number): Promise<ActionResult> {
  if (!Number.isInteger(id)) return { ok: false, error: "Invalid request" };
  try {
    await api.deleteMockInterview(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Records "no reply yet" on an applied job. */
export async function markNoReply(jobId: number): Promise<ActionResult> {
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request" };
  try {
    await api.updateJob(jobId, { no_reply: true });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true, message: "Noted. We'll keep counting." };
}

const money = (fd: FormData, k: string) => {
  const v = str(fd, k).replace(/[,\s]/g, "");
  if (!v) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
};

const offerFields = [
  "currency",
  "base",
  "bonus",
  "sign_on",
  "equity",
  "equity_value",
  "location",
  "start_date",
  "deadline",
  "other_offers",
  "notes",
] as const;

/** Saves the offer the user received. */
export async function saveOffer(jobId: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const fields: Record<string, string> = {};
  for (const k of offerFields) fields[k] = str(fd, k);
  const priorities = fd.getAll("priorities").map(String);
  fields.priorities = priorities.join(",");
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request", fields };
  const nums = { base: money(fd, "base"), bonus: money(fd, "bonus"), sign_on: money(fd, "sign_on"), equity_value: money(fd, "equity_value") };
  if (Object.values(nums).some((n) => Number.isNaN(n) || n < 0)) {
    return { ok: false, error: "Enter amounts as plain numbers, like 150000.", fields };
  }
  if (!nums.base) return { ok: false, error: "Enter the base salary.", fields };
  if (priorities.length > 5) return { ok: false, error: "Pick up to 5 priorities.", fields };
  try {
    await api.saveOffer(jobId, {
      currency: fields.currency.toUpperCase(),
      ...nums,
      equity: fields.equity,
      location: fields.location,
      start_date: fields.start_date,
      deadline: fields.deadline,
      other_offers: fields.other_offers,
      notes: fields.notes,
      priorities,
    });
  } catch (err) {
    return { ...fail(err), fields } as ActionResult;
  }
  refresh();
  return { ok: true, message: "Offer saved." };
}

/** Asks the AI for a negotiation plan (written in the background). */
export async function startOfferPlan(jobId: number): Promise<ActionResult> {
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request" };
  try {
    await api.startOfferPlan(jobId);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

const results = ["", "accepted", "declined", "negotiating"] as const;

/** Records how the offer ended. */
export async function setOfferResult(jobId: number, result: string, finalBase: number): Promise<ActionResult> {
  const r = results.find((x) => x === result);
  if (!Number.isInteger(jobId) || r === undefined || !Number.isFinite(finalBase) || finalBase < 0) {
    return { ok: false, error: "Invalid request" };
  }
  try {
    await api.setOfferResult(jobId, { result: r, final_base: finalBase });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Deletes the offer and its plan. */
export async function deleteOffer(jobId: number): Promise<ActionResult> {
  if (!Number.isInteger(jobId)) return { ok: false, error: "Invalid request" };
  try {
    await api.deleteOffer(jobId);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}
