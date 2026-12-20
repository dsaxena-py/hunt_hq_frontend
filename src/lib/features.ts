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
