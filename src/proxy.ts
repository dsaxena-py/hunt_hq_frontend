import { NextResponse, type NextRequest } from "next/server";

// Must match SESSION_COOKIE and ONBOARDED_COOKIE in src/lib/session.ts (that module is server-only).
const SESSION_COOKIE = "hunt_session";
const ONBOARDED_COOKIE = "hunt_onboarded";
// Reachable signed out (and before onboarding).
const PUBLIC_PATHS = ["/signin", "/signup", "/privacy", "/terms"];
// Reachable before a resume is uploaded.
const ONBOARDING_PATHS = ["/welcome", "/profile/resume"];

/**
 * Sends signed-out visitors to /signin, and signed-in users who haven't
 * uploaded a resume yet to /welcome. This only checks cookies; the backend
 * validates the session on every request.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // The extension's API checks its own token.
  if (PUBLIC_PATHS.includes(pathname) || pathname.startsWith("/ext/api/")) return NextResponse.next();
  if (request.cookies.has(SESSION_COOKIE)) {
    if (request.cookies.has(ONBOARDED_COOKIE) || ONBOARDING_PATHS.includes(pathname)) {
      return NextResponse.next();
    }
    const url = request.nextUrl.clone();
    url.pathname = "/welcome";
    url.search = "";
    return NextResponse.redirect(url);
  }
  const url = request.nextUrl.clone();
  url.pathname = "/signin";
  url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
