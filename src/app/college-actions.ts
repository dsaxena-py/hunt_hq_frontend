"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import * as api from "@/lib/api";
import { emptyCollegeProfile } from "@/lib/college";
import { setModeCookie, setOnboarded } from "@/lib/session";
import type { ActionResult, ChecklistItem, CollegeProfile, Mode, ProgramInput } from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");

/** Switches between Jobs and College hunt and opens that dashboard (or its onboarding). */
export async function switchMode(mode: Mode): Promise<ActionResult> {
  if (mode !== "jobs" && mode !== "college") return { ok: false, error: "Choose jobs or college." };
  let res;
  try {
    res = await api.setMode(mode);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  await setModeCookie(res.mode);
  await setOnboarded(res.onboarded);
  redirect(res.onboarded ? "/" : res.mode === "college" ? "/college/welcome" : "/welcome");
}

/** Brings the mode cookie in step with the account (switched on another device). */
export async function syncMode(mode: Mode): Promise<void> {
  if (mode !== "jobs" && mode !== "college") return;
  const me = await api.getMe().catch(() => null);
  if (!me || (me.user.mode ?? "jobs") !== mode) return;
  await setModeCookie(mode);
  await setOnboarded(me.onboarded ?? me.has_resume);
  refresh();
}

/**
 * Saves the College profile. The form sends it as JSON in `profile`;
 * `onboarding` sends the student on to the dashboard once it's ready.
 */
export async function saveCollegeProfile(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const raw = str(fd, "profile");
  let profile: CollegeProfile;
  try {
    profile = { ...emptyCollegeProfile(), ...JSON.parse(raw) };
  } catch {
    return { ok: false, error: "Something went wrong. Reload the page and try again." };
  }
  let res;
  try {
    res = await api.saveCollegeProfile(profile);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields: { profile: raw } };
  }
  if (str(fd, "onboarding") === "1") {
    if (!res.ready) return { ok: false, error: "Choose the level you want to study and at least one country.", fields: { profile: raw } };
    await setOnboarded(true);
    redirect("/?welcome=1");
  }
  refresh();
  return { ok: true, message: "Saved." };
}

/** Adds a university from the directory to the shortlist, then opens it to name the program. */
export async function shortlistUniversity(universityId: number, level: string): Promise<ActionResult> {
  let program;
  try {
    ({ program } = await api.addProgram({ university_id: universityId, level }));
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  redirect(`/college/programs/${program.id}?new=1`);
}

function programInput(fd: FormData): ProgramInput {
  const out: ProgramInput = {};
  for (const k of ["program", "level", "link", "deadline", "status", "notes"] as const) {
    if (fd.has(k)) out[k] = str(fd, k);
  }
  return out;
}

const formFields = (fd: FormData) =>
  Object.fromEntries(["university", "country", "program", "level", "link", "deadline", "status", "notes"].map((k) => [k, str(fd, k)]));

/** Adds a university that isn't in the directory, typed by the student. */
export async function addOwnProgram(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  let program;
  try {
    ({ program } = await api.addProgram({ ...programInput(fd), university: str(fd, "university"), country: str(fd, "country") }));
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields: formFields(fd) };
  }
  redirect(`/college/programs/${program.id}?new=1`);
}

export async function updateProgram(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    await api.updateProgram(id, programInput(fd));
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields: formFields(fd) };
  }
  refresh();
  return { ok: true, message: "Saved." };
}

export async function setProgramStatus(id: number, status: string): Promise<ActionResult> {
  try {
    await api.updateProgram(id, { status });
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true };
}

export async function removeProgram(id: number): Promise<ActionResult> {
  try {
    await api.deleteProgram(id);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  redirect("/");
}

/**
 * Adds a program from its page's link: the university is found by the
 * link's domain. When it isn't in the directory, the student adds the
 * university themselves with the link filled in.
 */
export async function addProgramFromLink(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const link = str(fd, "link").trim();
  if (!link) return { ok: false, error: "Paste the program page's web address." };
  let program;
  try {
    ({ program } = await api.addProgramFromLink(link));
  } catch (err) {
    if (err instanceof api.ApiError && err.code === "unknown_university") {
      redirect(`/college/universities?link=${encodeURIComponent(link)}#own`);
    }
    return { ok: false, error: api.apiErrorMessage(err), fields: { link } };
  }
  redirect(`/college/programs/${program.id}?new=link`);
}

/** Starts reading the program's page; the page refreshes until it's done. */
export async function readProgramPage(id: number): Promise<ActionResult> {
  try {
    await api.readProgramPage(id);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true };
}

/** Applies the details the student kept from the page and builds the checklist. */
export async function confirmProgramDetails(id: number, _prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const body: { program?: string; level?: string; deadline?: string } = {};
  for (const k of ["program", "level", "deadline"] as const) {
    const v = str(fd, k);
    if (v !== "" && v !== "keep") body[k] = v;
  }
  try {
    await api.confirmProgramDetails(id, body);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: "Confirmed. Your checklist is ready below." };
}

/** Saves the whole checklist (ticks, added and removed items). */
export async function saveProgramChecklist(id: number, items: Pick<ChecklistItem, "key" | "label" | "done">[]): Promise<ActionResult> {
  if (!Array.isArray(items)) return { ok: false, error: "Invalid request" };
  const clean = items.slice(0, 40).map((i) => ({ key: String(i.key ?? ""), label: String(i.label ?? "").slice(0, 200), done: Boolean(i.done) }));
  try {
    await api.saveChecklist(id, clean);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true };
}
