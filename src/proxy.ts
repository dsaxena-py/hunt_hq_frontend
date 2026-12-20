import { NextResponse, type NextRequest } from "next/server";

import { site } from "@/lib/site";

// Must match SESSION_COOKIE, ONBOARDED_COOKIE and MODE_COOKIE in src/lib/session.ts (that module is server-only).
const SESSION_COOKIE = "hunt_session";
const ONBOARDED_COOKIE = "hunt_onboarded";
const MODE_COOKIE = "hunt_mode";
// Reachable signed out (and before onboarding).
// /region: the visitor's market, for the landing page's pricing.
const PUBLIC_PATHS = ["/signin", "/signup", "/forgot-password", "/reset-password", "/unsubscribe", "/unsubscribe/one-click", "/reply", "/privacy", "/terms", "/region", site.landingPath, site.studentsPath];
// Reachable before a resume is uploaded.
const ONBOARDING_PATHS = ["/welcome", "/college/welcome", "/profile/resume", "/delete-account"];

const isBlog = (path: string) => path === site.blogPath || path.startsWith(site.blogPath + "/");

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
    if (site.sitePaths.includes(pathname) || isBlog(pathname)) return NextResponse.next();
    return NextResponse.redirect(new URL(pathname + search, site.appUrl));
  }
  // Already signed in: skip the sign-in and sign-up pages. An expired session
  // lands on /signin?expired=1 (src/lib/api.ts), which stays reachable.
  if (
    (pathname === "/signin" || pathname === "/signup") &&
    request.cookies.has(SESSION_COOKIE) &&
    !request.nextUrl.searchParams.has("expired")
  ) {
    const next = request.nextUrl.searchParams.get("next") ?? "";
    const safe = next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
    const url = request.nextUrl.clone();
    const target = new URL(safe, url);
    url.pathname = target.pathname;
    url.search = target.search;
    return NextResponse.redirect(url);
  }
  // The extension's API checks its own token.
  if (PUBLIC_PATHS.includes(pathname) || isBlog(pathname) || pathname.startsWith("/ext/api/")) return NextResponse.next();
  if (request.cookies.has(SESSION_COOKIE)) {
    if (request.cookies.has(ONBOARDED_COOKIE) || ONBOARDING_PATHS.includes(pathname)) {
      return NextResponse.next();
    }
    const url = request.nextUrl.clone();
    // College students start with their College profile, job seekers with a resume.
    url.pathname = request.cookies.get(MODE_COOKIE)?.value === "college" ? "/college/welcome" : "/welcome";
    url.search = "";
    return NextResponse.redirect(url);
  }
  const url = request.nextUrl.clone();
  url.pathname = "/signin";
  url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // email/: images in the backend's emails, which mail clients fetch without cookies.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|email/).*)"],
};
