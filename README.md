# Hunt HQ Frontend

Dashboard for Hunt HQ, built with Next.js 16 (App Router, Cache Components), TypeScript and Tailwind CSS. It talks to the [Hunt HQ backend](https://github.com/dsaxena-py/hunt_hq_backend).

## Pages

- **Landing page** (`hunthq.tech`, route `/home`): the public site, with sign-in and sign-up buttons that go to `app.hunthq.tech`. The same Heroku app serves both hosts; `src/proxy.ts` picks by host (`src/lib/site.ts`).
- **Blog** (`hunthq.tech/blog`): posts on resumes, applying, visas, interviews and using Hunt HQ. Posts are plain data in `src/lib/blog.ts`; add one there and it gets its own static page.

- **Sign up / Sign in** (`/signup`, `/signin`): email and password accounts. Each user sees only their own jobs and searches.
- **Forgot password** (`/forgot-password`, `/reset-password?token=…`): the backend emails a link that works once, for an hour; saving a new password signs out everywhere else and signs you in.
- **Delete account**: at the bottom of the Profile page (or `/delete-account`, linked from onboarding before a resume is uploaded). Needs the password and a typed DELETE; everything is deleted right away.
- **Welcome** (`/welcome`): after sign-up, upload your resume (required), check what Claude read from it, then set up your first search. Until a resume is uploaded, every page sends you here.
- **Profile** (`/profile`): contact details and address, personal details (date of birth, citizenship), links, experience and education, work authorization and start date, what you're looking for, voluntary self-identification (each with "Prefer not to say"), and your resume (PDF or DOCX, up to 5 MB). A meter shows how complete it is and links to what's missing: auto apply turns on at 100%.
- **Jobs** (`/`): jobs matched to your searches, checked every 4 hours. Each card shows its visa signal. Filter by New, Applied, Skipped or All, and by **Auto apply** (Greenhouse, Lever or Ashby on the employer's own board) or **Apply yourself**. Open the application, mark it applied, or skip it. If your profile says you need visa sponsorship, a **Visa** filter appears (Likely to sponsor, Hide "no sponsorship") and each job shows its sponsorship badge.
- **Job details** (`/jobs/:id`): description, highlights, salary and every place the job is listed, plus **Your resume for this role**: Claude scores the fit, lists skills the posting asks for that your resume doesn't show (with the quote), and suggests rewordings. Tick what's true, choose which of your skills to keep (each is rated for this job, and a resume lists at most 25), see the change in a live preview, then finalize and download the PDF. Two ways to apply: **Manual apply** (open the posting, then mark it applied) or **Auto apply via extension**, enabled once the profile is complete, the extension is connected and the job is on Greenhouse, Lever or Ashby. It asks which resume to send (the uploaded one or the one tailored for this job) and then shows the application's progress. Also on the job page: **Visa sponsorship** (what the posting says, and the employer's H-1B filings from the US Department of Labor's public data), **What happened** for applied jobs (replied, interview, offer, rejected), and a link to interview prep.
- **Interview prep** (`/jobs/:id/interview`): Claude writes likely questions by category (open one for why they'd ask and what a strong answer covers), practice stories in STAR form built only from your resume, with the details to add before the interview, questions to ask them and a checklist.
- **Searches** (`/sources`): searches by job role, location, country (US or India), work site (remote, hybrid, on-site), salary range (e.g. 120k or 12 LPA), job type and experience; manage them, the **Watchlist** (up to 25 companies' Greenhouse, Lever or Ashby boards, checked every 20 minutes; new matching roles show up in the bell in the header) and Workday companies, and see recent checks, their errors and when the next one runs. There is no fetch-now button: the backend checks for new jobs every 4 hours from a shared pool, and a new or changed search is matched against it right away.
- **Report** (`/report`): the weekly report: new jobs, applications, replies and interviews against the week before, per-day charts (with a table view), which searches and watched companies lead to replies, your funnel, uploaded vs tailored resume, and applications waiting 10+ days for a reply, where you can record what happened. Earlier weeks with `?weeks=N`. An alert arrives each Monday.
- **Apply** (`/apply`): applications prepared for auto-apply jobs (Greenhouse, Lever, Ashby). Review answers and cover letters at `/apply/[id]`, then send everything ready in one tap ("Auto apply all", with a resume choice). Nothing is sent without that approval.
- **Privacy Policy** (`/privacy`) and **Terms of Service** (`/terms`): public pages, linked from the footer and the sign-up form. Fill in the placeholders in `src/lib/legal.ts` (business name, contact email, governing law) before launch.
- **Plans** (`/billing`): Free, a 14-day free trial, Starter and Pro (limits and prices in `src/lib/plans.ts`, matching the backend). US prices are subscriptions; India prices are one-time passes in rupees that need an Indian card. Buying goes through Stripe Checkout, which the backend sets up; **Manage billing** opens Stripe's customer portal. The header shows the plan (`PlanChip.tsx`), and a notice covers the trial's last days and the two weeks after it, with an **Ask for more time** form. Admins (the backend's `ADMIN_EMAILS`) answer those requests at `/admin/trials`.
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

## Deploying to Heroku

The app runs on Heroku with the Node.js buildpack, as its own app next to the backend's. Heroku installs dependencies, runs `npm run build`, and starts `npm start` (`Procfile`); `next start` listens on Heroku's `PORT`. Node is pinned to 22 in `package.json`.

- Config Vars: `HUNT_API_URL=https://api.hunthq.tech`. Heroku sets `NODE_ENV=production`, which makes the session cookie `Secure` (HTTPS only).
- Domains: `app.hunthq.tech` (the app) plus `hunthq.tech` and `www.hunthq.tech` (the landing page), all on this Heroku app with automatic certificates.
- The browser extension works on `https://app.hunthq.tech` and `http://localhost:3000` without extra setup.

## Scripts

- `npm run dev`: development server
- `npm run build` / `npm start`: production build and server
- `npm run lint`: ESLint
