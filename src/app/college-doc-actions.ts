"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import * as api from "@/lib/api";
import type { ActionResult, EssayInput } from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const fail = (err: unknown): ActionResult => ({ ok: false, error: api.apiErrorMessage(err) });

/** Starts a new essay and opens it. */
export async function createEssay(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const fields = Object.fromEntries(["kind", "program_id", "title", "word_limit", "language"].map((k) => [k, str(fd, k)]));
  const body: EssayInput = { kind: fields.kind, title: fields.title, language: fields.language || "en" };
  if (fields.program_id) body.program_id = Number(fields.program_id);
  if (fields.word_limit) body.word_limit = Number(fields.word_limit);
  let essay;
  try {
    ({ essay } = await api.addEssay(body));
  } catch (err) {
    return { ...fail(err), fields } as ActionResult;
  }
  redirect(`/college/essays/${essay.id}`);
}

/** Saves the essay's text, details or facts. */
export async function saveEssay(id: number, body: EssayInput): Promise<ActionResult> {
  if (!Number.isInteger(id) || typeof body !== "object" || body === null) return { ok: false, error: "Invalid request" };
  const clean: EssayInput = {};
  if (typeof body.text === "string") clean.text = body.text;
  if (typeof body.title === "string") clean.title = body.title;
  if (typeof body.kind === "string") clean.kind = body.kind;
  if (typeof body.language === "string") clean.language = body.language;
  if (typeof body.prompt === "string") clean.prompt = body.prompt;
  if (typeof body.word_limit === "number") clean.word_limit = body.word_limit;
  if (typeof body.program_id === "number") clean.program_id = body.program_id;
  if (Array.isArray(body.facts)) clean.facts = body.facts.slice(0, 25).map((f) => ({ topic: String(f.topic ?? ""), text: String(f.text ?? "") }));
  try {
    await api.updateEssay(id, clean);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true, message: "Saved." };
}

export async function removeEssay(id: number): Promise<ActionResult> {
  try {
    await api.deleteEssay(id);
  } catch (err) {
    return fail(err);
  }
  redirect("/college/essays");
}

/** Starts Claude's review of the saved text; the page refreshes until it's done. */
export async function startEssayReview(id: number): Promise<ActionResult> {
  try {
    await api.reviewEssay(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Starts a first draft from the saved facts. */
export async function startEssayDraft(id: number): Promise<ActionResult> {
  try {
    await api.draftEssay(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

const recommenderFields = (fd: FormData) => Object.fromEntries(["name", "email", "title", "organization", "relation", "notes"].map((k) => [k, str(fd, k)]));

export async function addRecommender(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const fields = recommenderFields(fd);
  try {
    await api.addRecommender(fields);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields };
  }
  refresh();
  return { ok: true, message: `Added ${fields.name}.` };
}

export async function updateRecommender(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const fields = recommenderFields(fd);
  try {
    await api.updateRecommender(id, fields);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields };
  }
  refresh();
  return { ok: true, message: "Saved." };
}

export async function removeRecommender(id: number): Promise<ActionResult> {
  try {
    await api.deleteRecommender(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Adds a letter from a recommender for a program on the shortlist. */
export async function addLetter(recommenderId: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const programId = Number(str(fd, "program_id"));
  if (!programId) return { ok: false, error: "Choose a program." };
  try {
    await api.addLetter({ recommender_id: recommenderId, program_id: programId });
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function updateLetter(id: number, body: { status?: string; due?: string }): Promise<ActionResult> {
  const clean: { status?: string; due?: string } = {};
  if (typeof body?.status === "string") clean.status = body.status;
  if (typeof body?.due === "string") clean.due = body.due;
  try {
    await api.updateLetter(id, clean);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

export async function removeLetter(id: number): Promise<ActionResult> {
  try {
    await api.deleteLetter(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}
