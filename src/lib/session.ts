import "server-only";

import { cookies } from "next/headers";

/** httpOnly cookie holding the backend session token. */
export const SESSION_COOKIE = "hunt_session";

export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** Only callable from Server Actions and Route Handlers. */
export async function setSessionCookie(token: string, expiresAt: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

/** Only callable from Server Actions and Route Handlers. */
export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** A safe same-site path to return to after signing in. */
export function safeNext(next: unknown): string {
  const s = typeof next === "string" ? next : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/";
}
