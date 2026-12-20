import { NextResponse, type NextRequest } from "next/server";

import { unsubscribeEmail } from "@/lib/api";

/**
 * One-click unsubscribe (RFC 8058): mail apps POST here from the daily
 * and "did they reply?" emails' and College deadline reminders'
 * List-Unsubscribe header (`list=checkin`, `list=deadlines`). Opening it in a browser goes to the page
 * that asks first.
 */
export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("t") ?? "";
  if (token.length < 32 || token.length > 128) return new NextResponse(null, { status: 400 });
  try {
    const list = request.nextUrl.searchParams.get("list");
    await unsubscribeEmail(token, list === "checkin" || list === "deadlines" ? list : "digest");
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  return new NextResponse(null, { status: 200 });
}

export function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/unsubscribe";
  return NextResponse.redirect(url, 303);
}
