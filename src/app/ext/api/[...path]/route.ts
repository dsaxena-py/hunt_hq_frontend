/**
 * The browser extension's API: forwards /ext/api/* to the backend's
 * /api/v1/ext/*, so the extension only needs to know this app's address.
 * The extension sends its own token (not the dashboard's session cookie),
 * and the backend only accepts extension tokens on these routes.
 */

const ALLOWED = [
  /^session$/,
  /^queue$/,
  /^applications\/\d{1,12}\/(start|resolve|resume|cover-letter|status)$/,
];
const MAX_BODY = 512 * 1024;

async function forward(req: Request, ctx: RouteContext<"/ext/api/[...path]">) {
  const path = (await ctx.params).path.join("/");
  if (!ALLOWED.some((re) => re.test(path))) return Response.json({ error: "not found" }, { status: 404 });
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return Response.json({ error: "connect the extension first" }, { status: 401 });
  const base = process.env.HUNT_API_URL;
  if (!base) return Response.json({ error: "HUNT_API_URL is not set" }, { status: 500 });

  const headers = new Headers({ authorization: auth, accept: "application/json" });
  let body: ArrayBuffer | undefined;
  if (req.method === "POST") {
    body = await req.arrayBuffer();
    if (body.byteLength > MAX_BODY) return Response.json({ error: "request too large" }, { status: 413 });
    headers.set("content-type", "application/json");
  }
  let res: Response;
  try {
    res = await fetch(`${base.replace(/\/$/, "")}/api/v1/ext/${path}`, { method: req.method, headers, body, cache: "no-store" });
  } catch {
    return Response.json({ error: "the Hunt HQ server isn't reachable" }, { status: 502 });
  }
  const out = new Headers({ "cache-control": "no-store", "x-content-type-options": "nosniff" });
  for (const h of ["content-type", "content-disposition", "content-length"]) {
    const v = res.headers.get(h);
    if (v) out.set(h, v);
  }
  return new Response(res.body, { status: res.status, headers: out });
}

export const GET = forward;
export const POST = forward;
