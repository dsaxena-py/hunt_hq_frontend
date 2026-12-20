import { fetchAvatar } from "@/lib/api";

/**
 * The signed-in user's profile picture, read from the backend with their
 * session. Links add ?v=<avatar_at>, so a new picture gets a new URL and the
 * old one can be cached by the browser.
 */
export async function GET() {
  const res = await fetchAvatar();
  if (!res) return new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  return new Response(res.body, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
