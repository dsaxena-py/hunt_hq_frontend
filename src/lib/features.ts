import type { Completion } from "@/lib/types";

/**
 * Feature switches. NEXT_PUBLIC_* values are read at build time, so set the
 * Heroku config var and redeploy to change one.
 *
 * EXTENSION: the browser extension (auto apply: it fills in and sends
 * Greenhouse, Lever and Ashby forms). Off for now: its page, setup, the
 * "Auto apply" buttons and approving applications for it are hidden, and the
 * landing page, blog and legal pages don't mention it. Prepared applications
 * (answers and cover letters to copy) stay.
 */
export const EXTENSION = process.env.NEXT_PUBLIC_EXTENSION === "1";

/** What jobs on Greenhouse, Lever and Ashby (apply route "auto") are called: answers are prepared for them either way. */
export const AUTO_LABEL = EXTENSION ? "Auto apply" : "Prepared answers";

/**
 * The profile details worth asking everyone for when the extension is off:
 * matching, searches, visa badges and prepared answers use them. The rest
 * (street address, date of birth, citizenship, self-ID) is optional.
 */
export const KEY_FIELDS = [
  "resume",
  "first_name",
  "last_name",
  "phone",
  "city",
  "country",
  "current_title",
  "years_experience",
  "work_authorization",
  "needs_sponsorship",
];

/**
 * The profile meter. With the extension on it is the backend's completion as
 * is (auto apply needs every detail); off, only KEY_FIELDS count, taken from
 * the backend's missing list (never re-checked here).
 */
export function profileMeter(c: Completion): Completion {
  if (EXTENSION) return c;
  const missing = c.missing.filter((m) => KEY_FIELDS.includes(m.field));
  const total = KEY_FIELDS.length;
  const done = total - missing.length;
  return { percent: Math.round((done * 100) / total), done, total, missing };
}
