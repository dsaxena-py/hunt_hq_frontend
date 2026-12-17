# Hunt HQ Frontend

Dashboard for Hunt HQ, built with Next.js 16 (App Router, Cache Components), TypeScript and Tailwind CSS. It talks to the [Hunt HQ backend](https://github.com/dsaxena-py/hunt_hq_backend).

## Pages

- **Sign up / Sign in** (`/signup`, `/signin`): email and password accounts. Each user sees only their own jobs and searches.
- **Welcome** (`/welcome`): after sign-up, upload your resume (required), check what Claude read from it, then set up your first search. Until a resume is uploaded, every page sends you here.
- **Profile** (`/profile`): contact details and address, personal details (date of birth, citizenship), links, experience and education, work authorization and start date, what you're looking for, voluntary self-identification (each with "Prefer not to say"), and your resume (PDF or DOCX, up to 5 MB). A meter shows how complete it is and links to what's missing: auto apply turns on at 100%.
- **Jobs** (`/`): jobs fetched each morning. Filter by New, Applied, Skipped or All, and by **Auto apply** (Greenhouse, Lever or Ashby on the employer's own board) or **Apply yourself**. Open the application, mark it applied, or skip it.
- **Job details** (`/jobs/:id`): description, highlights, salary and every place the job is listed, plus **Your resume for this role**: Claude scores the fit, lists skills the posting asks for that your resume doesn't show (with the quote), and suggests rewordings. Tick what's true, choose which of your skills to keep (each is rated for this job, and a resume lists at most 25), see the change in a live preview, then finalize and download the PDF. Two ways to apply: **Manual apply** (open the posting, then mark it applied) or **Auto apply via extension**, enabled once the profile is complete, the extension is connected and the job is on Greenhouse, Lever or Ashby. It asks which resume to send (the uploaded one or the one tailored for this job) and then shows the application's progress.
- **Searches** (`/sources`): searches by job role, location, work site (remote, hybrid, on-site), salary range, job type and experience; manage them and Workday companies, fetch now, and see recent fetches and their errors.
- **Apply** (`/apply`): applications prepared for auto-apply jobs (Greenhouse, Lever, Ashby). Review answers and cover letters at `/apply/[id]`, then send everything ready in one tap ("Auto apply all", with a resume choice). Nothing is sent without that approval.
- **Privacy Policy** (`/privacy`) and **Terms of Service** (`/terms`): public pages, linked from the footer and the sign-up form. Hunt HQ is a paid service with a 14-day free trial (no payments are taken yet). The header shows the days left in the trial (from wide screens up), and a notice appears on every page in the last 3 days and after it ends (`src/components/Trial.tsx`). After the trial, job searches, resume checks, and preparing and sending applications are paused; the notice has an **Ask for more time** form, and shows the reply. Admins (the backend's `ADMIN_EMAILS`) answer requests at `/admin/trials`, linked from the header. Fill in the placeholders in `src/lib/legal.ts` (business name, contact email, governing law) before launch.
- **Extension** (`/extension`, the puzzle icon in the header): install steps for the browser extension, connect or disconnect it, and its status.

## Browser extension

`extension/` is a Chrome (Manifest V3) extension that sends approved applications from your own browser. See [extension/README.md](extension/README.md) to install it. In short: load it unpacked, open `/extension` and press Connect. It then opens each approved application, fills it in from your profile and the prepared answers, attaches the chosen resume and a cover letter, and submits after a short countdown you can stop. Anything it can't answer (a consent box, a CAPTCHA, an unknown question) is highlighted and left to you; when you submit it yourself, Hunt HQ notices.

The extension talks to the backend through this app (`/ext/api/*`, forwarded to the backend's `/api/v1/ext/*`) with its own token, which only works for applying.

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
