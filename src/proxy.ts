import { NextResponse, type NextRequest } from "next/server";

import { site } from "@/lib/site";

// Must match SESSION_COOKIE and ONBOARDED_COOKIE in src/lib/session.ts (that module is server-only).
const SESSION_COOKIE = "hunt_session";
const ONBOARDED_COOKIE = "hunt_onboarded";
// Reachable signed out (and before onboarding).
const PUBLIC_PATHS = ["/signin", "/signup", "/privacy", "/terms", site.landingPath];
// Reachable before a resume is uploaded.
const ONBOARDING_PATHS = ["/welcome", "/profile/resume"];

/**
 * Sends signed-out visitors to /signin, and signed-in users who haven't
 * uploaded a resume yet to /welcome. This only checks cookies; the backend
 * validates the session on every request.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // hunthq.tech: the landing page and the legal pages; the app lives on its own host.
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  if (site.hosts.includes(host)) {
    if (pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = site.landingPath;
      return NextResponse.rewrite(url);
    }
    if (site.sitePaths.includes(pathname)) return NextResponse.next();
    return NextResponse.redirect(new URL(pathname + search, site.appUrl));
  }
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
