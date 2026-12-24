"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import type { ActionResult } from "@/lib/types";

const fail = (err: unknown): ActionResult => ({ ok: false, error: api.apiErrorMessage(err) });
const validId = (id: unknown): id is number => typeof id === "number" && Number.isInteger(id) && id > 0;

/** Reads a university's course list again (after a failure, or when it's a month old). */
export async function readUniversityCourses(id: number): Promise<ActionResult> {
  if (!validId(id)) return { ok: false, error: "Invalid request" };
  try {
    await api.readUniversityCourses(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Reads a course's page again. */
export async function readCoursePage(id: number): Promise<ActionResult> {
  if (!validId(id)) return { ok: false, error: "Invalid request" };
  try {
    await api.readCoursePage(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Puts a course, with its university, on the shortlist. */
export async function addCourse(id: number): Promise<ActionResult> {
  if (!validId(id)) return { ok: false, error: "Invalid request" };
  try {
    await api.addCourse(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}

/** Puts a field of study at a university on the shortlist, named as the field. */
export async function addDegree(id: number): Promise<ActionResult> {
  if (!validId(id)) return { ok: false, error: "Invalid request" };
  try {
    await api.addDegree(id);
  } catch (err) {
    return fail(err);
  }
  refresh();
  return { ok: true };
}
