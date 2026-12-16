# Hunt HQ Frontend

Next.js app for Hunt HQ, written in TypeScript. The backend is a separate repo: `dsaxena-py/hunt_hq_backend` (Go, Gin, Gorm, PostgreSQL on Supabase), which serves its API under `/api/v1`.

## Git workflow

- Work directly on `main`: commit and push to `main`.
- Don't create feature branches or pull requests unless the user asks for them.

## Stack notes

- Next.js 16 with `cacheComponents` and `partialPrefetching` on. APIs differ from older versions: read the guides in `node_modules/next/dist/docs/` before writing Next.js code (see AGENTS.md).
- Uncached data (backend calls, `searchParams`, `params`) must be read inside a `<Suspense>` boundary. Pages render a static shell and stream the data in.
- Middleware is called Proxy in Next.js 16 (`src/proxy.ts`); it holds the optional `DASHBOARD_PASSWORD` check.
- Backend calls only from the server: `src/lib/api.ts` (`server-only`). Mutations are Server Actions in `src/app/actions.ts` that call `refresh()` afterwards.
- React clears forms after an action, so failed form actions return the submitted `fields` and forms use them as `defaultValue`.
- Tailwind CSS v4; shared bits in `src/components/ui.tsx`.

## Checks

- `npx next typegen && npx tsc --noEmit`, `npm run lint`, `npm run build`
