"use server";

import { redirect } from "next/navigation";

import * as api from "@/lib/api";
import { clearSessionCookie, safeNext, setOnboarded, setSessionCookie } from "@/lib/session";
import type { ActionResult } from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");

/** On failure, return the submitted email/name (never the password) so the form keeps them. */
function failAuth(err: unknown, fd: FormData): ActionResult {
  const fields: Record<string, string> = {};
  for (const k of ["email", "first_name", "last_name"]) fields[k] = str(fd, k);
  return { ok: false, error: api.apiErrorMessage(err), fields };
}

export async function signUp(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const password = str(fd, "password");
  if (password !== str(fd, "confirm_password")) {
    return failAuth(new api.ApiError("Passwords don't match", 400), fd);
  }
  let session;
  try {
    session = await api.signUp({
      email: str(fd, "email"),
      password,
      first_name: str(fd, "first_name"),
      last_name: str(fd, "last_name"),
    });
  } catch (err) {
    return failAuth(err, fd);
  }
  await setSessionCookie(session.token, session.expires_at);
  await setOnboarded(false);
  redirect("/welcome");
}

export async function signIn(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  let session;
  try {
    session = await api.signIn({ email: str(fd, "email"), password: str(fd, "password") });
  } catch (err) {
    return failAuth(err, fd);
  }
  await setSessionCookie(session.token, session.expires_at);
  await setOnboarded(session.has_resume);
  redirect(session.has_resume ? safeNext(fd.get("next")) : "/welcome");
}

export async function forgotPassword(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const email = str(fd, "email").trim();
  try {
    await api.forgotPassword(email);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err), fields: { email } };
  }
  return { ok: true, message: email };
}

export async function resetPassword(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const password = str(fd, "password");
  if (password !== str(fd, "confirm_password")) {
    return { ok: false, error: "Passwords don't match" };
  }
  let session;
  try {
    session = await api.resetPassword({ token: str(fd, "token"), password });
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  await setSessionCookie(session.token, session.expires_at);
  await setOnboarded(session.has_resume);
  redirect(session.has_resume ? "/" : "/welcome");
}

export async function deleteAccount(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  if (str(fd, "confirm").trim().toLowerCase() !== "delete") {
    return { ok: false, error: "Type DELETE to confirm." };
  }
  try {
    await api.deleteAccount(str(fd, "password"));
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  await clearSessionCookie();
  await setOnboarded(false);
  redirect("/signin?deleted=1");
}

export async function signOut(): Promise<void> {
  try {
    await api.signOut();
  } catch {
    // Still clear the cookie locally if the backend call fails.
  }
  await clearSessionCookie();
  await setOnboarded(false);
  redirect("/signin");
}
