import { downloadResume } from "@/lib/api";

/** Streams one of the signed-in user's resumes (?id=, else the default) from the backend. */
export async function GET(req: Request) {
  const id = Number(new URL(req.url).searchParams.get("id"));
  const res = await downloadResume(Number.isInteger(id) && id > 0 ? id : undefined);
  if (!res.ok) {
    return new Response(res.status === 404 ? "No resume uploaded" : "Couldn't download the resume", {
      status: res.status === 401 ? 401 : res.status === 404 ? 404 : 502,
    });
  }
  const headers = new Headers({ "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" });
  for (const h of ["content-type", "content-disposition", "content-length"]) {
    const v = res.headers.get(h);
    if (v) headers.set(h, v);
  }
  return new Response(res.body, { headers });
}
