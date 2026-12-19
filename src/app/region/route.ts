import { getVisitorRegion } from "@/lib/api";

/**
 * The visitor's market (US, India, or not open yet) from their IP address,
 * for the landing page's pricing. Public on both hosts (src/proxy.ts).
 */
export async function GET() {
  try {
    return Response.json(await getVisitorRegion(), { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ region: "us", country: "", known: false }, { headers: { "Cache-Control": "private, no-store" } });
  }
}
