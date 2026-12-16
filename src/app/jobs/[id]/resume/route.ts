import { downloadTailoredResume } from "@/lib/api";

/** Streams the resume tailored for this job as a PDF. */
export async function GET(_req: Request, ctx: RouteContext<"/jobs/[id]/resume">) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response("Not found", { status: 404 });
  const res = await downloadTailoredResume(id);
  if (!res.ok) {
    return new Response(res.status === 409 ? "Your resume hasn't been read yet" : "Couldn't build the resume", {
      status: res.status === 401 ? 401 : res.status === 404 ? 404 : res.status === 409 ? 409 : 502,
    });
  }
  const headers = new Headers({ "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" });
  for (const h of ["content-type", "content-disposition", "content-length"]) {
    const v = res.headers.get(h);
    if (v) headers.set(h, v);
  }
  return new Response(res.body, { headers });
}
