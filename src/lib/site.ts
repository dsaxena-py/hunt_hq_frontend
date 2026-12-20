/**
 * The public site (hunthq.tech) and the app (app.hunthq.tech) are served by
 * the same Next.js app. The Proxy shows the landing page on the site's hosts
 * and sends everything else there to the app.
 */
export const site = {
  /** Where the app lives; the landing page's sign-in links go here. */
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://app.hunthq.tech",
  /** Where the landing page lives. */
  homeUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://hunthq.tech",
  /** Hosts that show the landing page at `/`. */
  hosts: ["hunthq.tech", "www.hunthq.tech"],
  /** The landing page's own route (also reachable on the app's host, for previews). */
  landingPath: "/home",
  /** Paths the site's hosts serve themselves; anything else goes to the app. */
  sitePaths: ["/home", "/students", "/privacy", "/terms", "/region"],
  /** College hunt's landing page (on both hosts, public). */
  studentsPath: "/students",
  /** Served on the site's hosts with everything under it, and public on the app's host. */
  blogPath: "/blog",
};
