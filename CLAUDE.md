# Hunt HQ Frontend

Next.js app for Hunt HQ, written in TypeScript. The backend is a separate repo: `dsaxena-py/hunt_hq_backend` (Go, Gin, Gorm, PostgreSQL on Supabase), which serves its API under `/api/v1`.

## Git workflow

- Work directly on `main`: commit and push to `main`.
- Don't create feature branches or pull requests unless the user asks for them.

## Stack notes

- Next.js 16 with `cacheComponents` and `partialPrefetching` on. APIs differ from older versions: read the guides in `node_modules/next/dist/docs/` before writing Next.js code (see AGENTS.md).
- Uncached data (backend calls, `searchParams`, `params`) must be read inside a `<Suspense>` boundary. Pages render a static shell and stream the data in.
- Middleware is called Proxy in Next.js 16 (`src/proxy.ts`); it redirects visitors without a session cookie to `/signin`.
- Auth: the backend session token lives in the httpOnly `hunt_session` cookie (`src/lib/session.ts`). `src/lib/api.ts` sends it on every call and redirects to `/signin` on 401. Cookies can only be set in Server Actions/Route Handlers.
- Backend calls only from the server: `src/lib/api.ts` (`server-only`). Mutations are Server Actions (`src/app/actions.ts`, `src/app/auth-actions.ts`, `src/app/profile/actions.ts`) that call `refresh()` afterwards.
- `redirect()` works by throwing. In `catch` blocks use `apiErrorMessage(err)`, which rethrows anything that isn't an `ApiError`, so redirects aren't swallowed.
- React clears forms after an action, so failed form actions return the submitted `fields` and forms use them as `defaultValue`. Forms with `<select>`s also need `key={JSON.stringify(fields)}`, because React resets selects to their first-render value.
- `src/lib/api.ts` reads `HUNT_API_URL` only after the cookie/header lookup, so pages that call the backend are never prerendered at build time. Keep it that way.
- Apply (`src/app/apply/`): the review form (`ApplicationForm.tsx`) uses controlled inputs and submits through `onSubmit` + `startTransition(formAction)` instead of `action=`, so React doesn't reset the selects. It re-syncs from the server when `app.updated_at` changes (Next.js keeps visited pages alive and refreshes them in the background). Only changed answers are sent, so untouched ones keep their source (profile, Claude).
- Tailwind CSS v4; shared bits in `src/components/ui.tsx`.

## Checks

- `npx next typegen && npx tsc --noEmit`, `npm run lint`, `npm run build`
