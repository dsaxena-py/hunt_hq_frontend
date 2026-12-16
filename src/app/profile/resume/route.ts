import { downloadResume } from "@/lib/api";

/** Streams the signed-in user's resume from the backend. */
export async function GET() {
  const res = await downloadResume();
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
