# Hunt HQ Frontend

Dashboard for Hunt HQ, built with Next.js 16 (App Router, Cache Components), TypeScript and Tailwind CSS. It talks to the [Hunt HQ backend](https://github.com/dsaxena-py/hunt_hq_backend).

## Pages

- **Sign up / Sign in** (`/signup`, `/signin`): email and password accounts. Each user sees only their own jobs and searches.
- **Welcome** (`/welcome`): after sign-up, upload your resume (required), check what Claude read from it, then set up your first search. Until a resume is uploaded, every page sends you here.
- **Profile** (`/profile`): contact details, links, experience, work authorization, what you're looking for, and your resume (PDF or DOCX, up to 5 MB).
- **Jobs** (`/`): jobs fetched each morning. Filter by New, Applied, Skipped or All, and by **Auto apply** (Greenhouse, Lever or Ashby on the employer's own board) or **Apply yourself**. Open the application, mark it applied, or skip it.
- **Job details** (`/jobs/:id`): description, highlights, salary and every place the job is listed, plus **Your resume for this role**: Claude scores the fit, lists skills the posting asks for that your resume doesn't show (with the quote), and suggests rewordings. Tick what's true, choose which of your skills to keep (each is rated for this job, and a resume lists at most 25), see the change in a live preview, then finalize and download the PDF.
- **Searches** (`/sources`): searches by job role, location, work site (remote, hybrid, on-site), salary range, job type and experience; manage them and Workday companies, fetch now, and see recent fetches and their errors.
- **Apply** (`/apply`): applications prepared for auto-apply jobs (Greenhouse, Lever, Ashby). Review answers and cover letters at `/apply/[id]`, then approve everything ready in one tap. Nothing is sent without approval; automatic sending is not built yet.

## Getting started

1. Start the backend (see its README).
2. Configure the dashboard:
   ```bash
   cp .env.example .env.local
   ```
   Set `HUNT_API_URL` to the backend (e.g. `http://localhost:8080`).
3. Run it:
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000 and create an account. The first account takes over any jobs and searches created before accounts existed.

## How it talks to the backend

All backend calls happen on the server (`src/lib/api.ts`, marked `server-only`), and changes go through Server Actions. Signing in stores the backend's session token in an httpOnly cookie (`hunt_session`), so browser scripts can't read it. `src/proxy.ts` sends visitors without a session cookie to `/signin`; the backend validates the session on every request, and an expired session also lands on `/signin`.

## Scripts

- `npm run dev`: development server
- `npm run build` / `npm start`: production build and server
- `npm run lint`: ESLint
