# Hunt HQ Frontend

Dashboard for Hunt HQ, built with Next.js 16 (App Router, Cache Components), TypeScript and Tailwind CSS. It talks to the [Hunt HQ backend](https://github.com/dsaxena-py/hunt_hq_backend).

## Pages

- **Jobs** (`/`): jobs fetched each morning. Filter by New, Applied, Skipped or All, and by **Auto apply** (Greenhouse, Lever or Ashby on the employer's own board) or **Apply yourself**. Open the application, mark it applied, or skip it.
- **Job details** (`/jobs/:id`): description, highlights, salary and every place the job is listed.
- **Searches** (`/sources`): manage JSearch searches and Workday companies, fetch now, and see recent fetches and their errors.

## Getting started

1. Start the backend (see its README).
2. Configure the dashboard:
   ```bash
   cp .env.example .env.local
   ```
   Set `HUNT_API_URL` to the backend (e.g. `http://localhost:8080`) and `HUNT_API_TOKEN` to the backend's `API_TOKEN`.
3. Run it:
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000.

## How it talks to the backend

All backend calls happen on the server (`src/lib/api.ts`, marked `server-only`), and changes go through Server Actions (`src/app/actions.ts`). The API token never reaches the browser.

Set `DASHBOARD_PASSWORD` to protect the whole dashboard with a browser password prompt (`src/proxy.ts`). Do this before putting it online: anyone who can open the dashboard can use the backend through it.

## Scripts

- `npm run dev`: development server
- `npm run build` / `npm start`: production build and server
- `npm run lint`: ESLint
