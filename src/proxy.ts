import { NextResponse, type NextRequest } from "next/server";

// Must match SESSION_COOKIE in src/lib/session.ts (that module is server-only).
const SESSION_COOKIE = "hunt_session";
const PUBLIC_PATHS = ["/signin", "/signup"];

/**
 * Sends signed-out visitors to /signin. This only checks that a session
 * cookie exists; the backend validates it on every request.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PATHS.includes(pathname) || request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = "/signin";
  url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
