# Hunt HQ Frontend

Next.js app for Hunt HQ, written in TypeScript. The backend is a separate repo: `dsaxena-py/hunt_hq_backend` (Go, Gin, Gorm, PostgreSQL on Supabase), which serves its API under `/api/v1`.

## Git workflow

- Work directly on `main`: commit and push to `main`.
- Don't create feature branches or pull requests unless the user asks for them.

## Stack notes

- Next.js 16 with `cacheComponents` and `partialPrefetching` on. APIs differ from older versions: read the guides in `node_modules/next/dist/docs/` before writing Next.js code (see AGENTS.md).
- Uncached data (backend calls, `searchParams`, `params`) must be read inside a `<Suspense>` boundary. Pages render a static shell and stream the data in.
- Middleware is called Proxy in Next.js 16 (`src/proxy.ts`); it redirects visitors without a session cookie to `/signin`, and sends visitors who have one away from `/signin` and `/signup` (to `?next=` or `/`), except `/signin?expired=1`, where an expired session lands.
- Auth: the backend session token lives in the httpOnly `hunt_session` cookie (`src/lib/session.ts`). `src/lib/api.ts` sends it on every call and redirects to `/signin` on 401. Cookies can only be set in Server Actions/Route Handlers.
- Backend calls only from the server: `src/lib/api.ts` (`server-only`). Mutations are Server Actions (`src/app/actions.ts`, `src/app/auth-actions.ts`, `src/app/(app)/profile/actions.ts`) that call `refresh()` afterwards.
- `redirect()` works by throwing. In `catch` blocks use `apiErrorMessage(err)`, which rethrows anything that isn't an `ApiError`, so redirects aren't swallowed.
- React clears forms after an action, so failed form actions return the submitted `fields` and forms use them as `defaultValue`. Forms with `<select>`s also need `key={JSON.stringify(fields)}`, because React resets selects to their first-render value.
- `src/lib/api.ts` reads `HUNT_API_URL` only after the cookie/header lookup, so pages that call the backend are never prerendered at build time. Keep it that way.
- Onboarding: the `hunt_onboarded` cookie (set at sign-in from `has_resume`, and on resume upload/removal) tells the Proxy whether to send the user to `/welcome`. Keep `/welcome` and `/profile/resume` reachable without it.
- Resume tailoring (`ResumeCoach.tsx` server, `ResumeTailor.tsx` client): `src/lib/tailor.ts` mirrors the backend's `Tailor` for the live preview; keep the two in step.
- Apply (`src/app/(app)/apply/`): the review form (`ApplicationForm.tsx`) uses controlled inputs and submits through `onSubmit` + `startTransition(formAction)` instead of `action=`, so React doesn't reset the selects. It re-syncs from the server when `app.updated_at` changes (Next.js keeps visited pages alive and refreshes them in the background). Only changed answers are sent, so untouched ones keep their source (profile, Claude).
- Auto apply: `src/components/ApplyOptions.tsx` (job page: Manual apply / Auto apply via extension), `ApproveAll.tsx` (Apply page), `ExtensionSetup.tsx` (`/extension`), `ProfileCompletion.tsx` (the meter). The profile's `completion` comes from the backend (`apply.ProfileCompletion`); don't recompute it here.
- Browser extension (`extension/`): plain JavaScript, no build step. `bridge.js` runs on this app's pages and talks to them with `window.postMessage` (`source: "hunt-app"` / `"hunt-ext"`; see `src/lib/use-extension.ts`); the page never sees the extension's token. `filler.js` runs on Greenhouse, Lever and Ashby. The extension calls `/ext/api/*` (`src/app/ext/api/[...path]/route.ts`), which forwards an allowlist of paths to the backend's `/api/v1/ext/*`; `src/proxy.ts` lets those through without the session cookie. It never ticks consent boxes or answers self-ID questions on its own.
- Testing the extension: Playwright `launchPersistentContext` with `channel: "chromium"`, `--load-extension`, and a local HTTPS stand-in for the portals via `--host-resolver-rules` + `--ignore-certificate-errors` (`context.route` doesn't see tabs the extension opens). Never submit test applications to real employers.
- Legal pages (`src/app/(app)/privacy`, `src/app/(app)/terms`, shared `LegalPage.tsx`, details in `src/lib/legal.ts`): they describe what data goes where (for example, what is sent to Claude and what the extension reads). Update them whenever that changes. They are public in `src/proxy.ts`. The trial length (`legal.trialDays`) must match the backend's `models.TrialDays`; the trial's state comes from `trial` on `GET /profile` (`src/components/Trial.tsx`). After the trial the backend answers paid routes with 402 (`trial_ended`), whose message the buttons show; auto apply (`ApplyOptions`, `ApproveAll`) is disabled up front. Extension requests: `TrialRequestForm.tsx`, `src/app/(app)/trial/actions.ts`; admins answer at `/admin/trials` (`is_admin` on `GET /profile`).
- A `"use client"` module must not export plain helpers that server components call (React error: "Attempted to call X() from the server"). Put shared helpers in `src/lib/` (e.g. `outcomeLabel` in `src/lib/format.ts`).
- Features (`src/app/feature-actions.ts` holds their Server Actions): visa badges and card (`Visa.tsx`), outcomes (`Outcome.tsx`), interview prep (`src/app/(app)/jobs/[id]/interview/`; old packs may hold `null` lists, so the page normalizes them), watchlist (`WatchForms.tsx`, `/sources#watchlist`), alerts (`AlertsBell.tsx` in `UserMenu`), weekly report (`src/app/(app)/report/`, `DayChart.tsx`: single-series columns in the clay accent, with a table view).
- Route groups: the app's pages live in `src/app/(app)/`, whose layout has the header, trial notice and footer; the root layout only has fonts and the paper background. The landing page is `src/app/(site)/home/` (`/home`), with its own nav and footer.
- Landing page (hunthq.tech): `src/proxy.ts` rewrites `/` on the site's hosts (`src/lib/site.ts`) to `/home`, serves `/privacy` and `/terms` there, and redirects everything else to `app.hunthq.tech`. Its sections are client components in `src/components/landing/` using `motion/react` (wrapped in `MotionConfig reducedMotion="user"`); keep `/home` static (no backend calls, no `Date`). Its claims must match what the app does (no made-up numbers or testimonials). Every section is scroll-driven: its animation follows the scroll position (forward and back) through `useScroll`/`useTransform`, not one-time `whileInView` or timers. Sections share the page width through `frame` (full window up to 1680px). Shared helpers live in `scroll.tsx` (`frame`, `SectionHead` with word-by-word `ScrubWords`, `useStep`, `useScrubbed`, `useWide`). On wide screens the hero, "How it works" and "Your day" pin with `position: sticky`, and the feature cards stack with sticky tops, so nothing above them may use `overflow: hidden` (use `overflow-x-clip`). Phones and reduced motion get unpinned fallbacks.
- Next.js keeps visited pages mounted but hidden, so tests should use visible locators (`h1:visible`).
- Hosting: Heroku (Node.js buildpack, `Procfile`, Node 22 in `engines`) at `https://app.hunthq.tech`; backend at `https://api.hunthq.tech`. The extension's built-in addresses (`BUILT_IN_ORIGINS` in `extension/background.js`, the manifest, `options.js`) include both the production and the localhost address; keep them in step.
- Tailwind CSS v4; shared bits in `src/components/ui.tsx`. Icon-only buttons use `iconButtonClass`: adding `px-0` to `buttonClass.ghost` loses to its `px-3.5`.

## Design system

- Neutral, warm palette: `globals.css` redefines Tailwind's scales in `@theme` (neutral = warm stone, emerald = sage, sky = dusty blue, amber = clay, red = brick), so the usual class names give the muted colors. Headings use Instrument Serif (`font-display`, and every `h1`).
- Buttons: use `buttonClass.primary | secondary | ghost | danger` from `ui.tsx` (ink pills). Inputs: `inputClass`, `textareaClass`.
- Page layout: wrap pages in `<PageTransition>` and start with `<PageHero eyebrow title illustration actions>`; use `<Reveal fallback>` instead of `<Suspense>` for data blocks (slides the content in), `SectionTitle`, `EmptyState`, `Card` (`interactive` for hover lift), `Badge` (`dot`, `pulse`).
- Illustrations: inline SVGs in `src/components/illustrations.tsx`, colored through the `--ill-*` CSS variables (with dark-mode values). Put CSS animation classes (`ill-float`, `ill-spin`, ...) on an inner `<g>`, never on an element with a `transform` attribute: the animation replaces the attribute.
- Motion: CSS entrance classes `anim-rise | anim-fade | anim-pop`, staggered with the `--i` CSS variable; `motion/react` for the sliding nav/segment pills (`layoutId`) and `CountUp`; React `<ViewTransition>` for page transitions (links set `transitionTypes`: `nav-forward`, `nav-back`, `nav-tab`) and shared-title morphs (`name="job-title-<id>"`, `share="morph"`). Everything turns off under `prefers-reduced-motion`.
- Company logos go through `LogoImage`, which falls back to an initial when the image fails.

## Checks

- `npx next typegen && npx tsc --noEmit`, `npm run lint`, `npm run build`
