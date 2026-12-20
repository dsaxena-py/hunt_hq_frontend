import { Search, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";

import { CollegeDashboard } from "@/components/college/CollegeDashboard";
import { CountUp } from "@/components/CountUp";
import { MorningIllustration } from "@/components/illustrations";
import { AutoRefresh } from "@/components/AutoRefresh";
import { JobCard } from "@/components/JobCard";
import { Segmented } from "@/components/Segmented";
import {
  EmptyState,
  ErrorBox,
  PageHero,
  PageTransition,
  Reveal,
  SkeletonList,
  buttonClass,
  inputClass,
} from "@/components/ui";
import { apiErrorMessage, getOPT, getProfile, listJobs } from "@/lib/api";
import { formatPlainDate } from "@/lib/format";
import { getModeCookie } from "@/lib/session";
import { AUTO_LABEL } from "@/lib/features";

const PAGE_SIZE = 30;

const statusTabs = [
  { value: "new", label: "New" },
  { value: "saved", label: "Saved" },
  { value: "applied", label: "Applied" },
  { value: "skipped", label: "Skipped" },
  { value: "all", label: "All" },
];

const routeTabs = [
  { value: "", label: "All jobs" },
  { value: "auto", label: AUTO_LABEL },
  { value: "manual", label: "Apply yourself" },
];

const visaTabs = [
  { value: "", label: "Any" },
  { value: "likely", label: "Likely to sponsor" },
  { value: "open", label: "Hide “no sponsorship”" },
  { value: "cap", label: "Cap-exempt" },
];

const sortTabs = [
  { value: "match", label: "Best match" },
  { value: "new", label: "Newest" },
];

type JobSearch = { status?: string; route?: string; visa?: string; q?: string; page?: string; sort?: string };

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

/** Home: the jobs board, or the College dashboard in College mode. */
export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<SkeletonList rows={3} />}>
      <Home searchParams={searchParams} />
    </Suspense>
  );
}

async function Home({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  if ((await getModeCookie()) === "college") {
    const welcome = first((await searchParams).welcome) === "1";
    return (
      <PageTransition>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <CollegeDashboard welcome={welcome} />
        </Reveal>
      </PageTransition>
    );
  }
  return <JobsPage searchParams={searchParams} />;
}

function JobsPage({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero
          eyebrow="Your morning board"
          title={
            <>
              Fresh roles, <em className="text-neutral-500">all day.</em>
            </>
          }
          illustration={<MorningIllustration />}
        >
          <p>Gathered from LinkedIn, Indeed, Glassdoor, Naukri and company career sites every 4 hours, even while you sleep.</p>
          <Suspense fallback={<div className="mt-5 h-14" />}>
            <Stats />
          </Suspense>
        </PageHero>
        <Suspense fallback={null}>
          <OPTWarning />
        </Suspense>
        <Reveal fallback={<SkeletonList />}>
          <JobsView searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

/** Warns when the OPT unemployment days are nearly used up (or over). */
async function OPTWarning() {
  let data;
  try {
    data = await getOPT();
  } catch {
    return null;
  }
  const { plan, result: r } = data;
  if (!plan || !r || !r.started || r.ended || !(r.over || (!r.employed && r.left <= 30))) return null;
  return (
    <div
      role={r.over ? "alert" : "status"}
      className={`anim-rise flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
        r.over
          ? "border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          : "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100"
      }`}
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
      <p>
        {r.over ? (
          <>You&apos;ve passed your OPT unemployment limit. Talk to your DSO right away.</>
        ) : (
          <>
            {r.left === 1 ? "1 OPT unemployment day left" : `${r.left} OPT unemployment days left`}
            {r.last_day && r.last_day !== plan.end_date && <> (through {formatPlainDate(r.last_day)})</>}.
          </>
        )}{" "}
        <Link href="/visa#opt" className="font-medium underline underline-offset-4">
          Open the counter
        </Link>
      </p>
    </div>
  );
}

async function Stats() {
  let fresh, auto, applied;
  try {
    [fresh, auto, applied] = await Promise.all([
      listJobs({ status: "new", limit: 1 }),
      listJobs({ status: "new", route: "auto", limit: 1 }),
      listJobs({ status: "applied", limit: 1 }),
    ]);
  } catch {
    return null;
  }
  const stats = [
    { label: "New", value: fresh.total },
    { label: AUTO_LABEL, value: auto.total },
    { label: "Applied", value: applied.total },
  ];
  return (
    <dl className="mt-5 flex gap-6 sm:gap-8">
      {stats.map((st, n) => (
        <div key={st.label} className="anim-rise" style={{ "--i": n + 3 } as CSSProperties}>
          <dt className="text-xs tracking-wide text-neutral-500 uppercase">{st.label}</dt>
          <dd className="font-display text-4xl leading-none text-neutral-900 dark:text-neutral-50">
            <CountUp value={st.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

async function JobsView({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  let profile;
  try {
    profile = await getProfile();
  } catch (err) {
    return <ErrorBox title="Couldn't load jobs" message={apiErrorMessage(err)} />;
  }
  // With a resume that has been read, jobs are scored: best match first by default.
  const scored = profile.resume?.parse_status === "ready";
  const defaultSort = scored ? "match" : "new";
  const s: JobSearch = {
    status: first(sp.status) ?? "new",
    route: first(sp.route) ?? "",
    visa: first(sp.visa) ?? "",
    q: first(sp.q) ?? "",
    page: first(sp.page),
    sort: first(sp.sort) === "match" || first(sp.sort) === "new" ? first(sp.sort) : defaultSort,
  };
  const page = Math.max(1, Number(s.page) || 1);

  const href = (patch: Partial<JobSearch>) => {
    const next = { ...s, page: undefined, ...patch };
    const qs = new URLSearchParams();
    if (next.status && next.status !== "new") qs.set("status", next.status);
    if (next.route) qs.set("route", next.route);
    if (next.visa) qs.set("visa", next.visa);
    if (next.q) qs.set("q", next.q);
    if (next.sort && next.sort !== defaultSort) qs.set("sort", next.sort);
    if (next.page && next.page !== "1") qs.set("page", next.page);
    const str = qs.toString();
    return str ? `/?${str}` : "/";
  };

  const needsVisa = profile.profile.needs_sponsorship === true;
  let data;
  try {
    const visa = s.visa === "likely" || s.visa === "open" ? s.visa : "";
    data = await listJobs({
      status: s.status === "all" ? undefined : s.status,
      route: s.route,
      visa,
      cap_exempt: s.visa === "cap" ? "1" : "",
      q: s.q,
      sort: s.sort === "match" ? "match" : "",
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    });
  } catch (err) {
    return <ErrorBox title="Couldn't load jobs" message={apiErrorMessage(err)} />;
  }
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  // Just after onboarding, the new search is being matched in the background.
  const matching = first(sp.fetching) === "1" && data.total === 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented items={statusTabs.map((t) => ({ label: t.label, href: href({ status: t.value }), active: t.value === s.status }))} />
        <form action="/" className="relative sm:w-72">
          {s.status !== "new" && <input type="hidden" name="status" value={s.status} />}
          {s.route && <input type="hidden" name="route" value={s.route} />}
          {s.visa && <input type="hidden" name="visa" value={s.visa} />}
          {s.sort !== defaultSort && <input type="hidden" name="sort" value={s.sort} />}
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" strokeWidth={1.8} aria-hidden />
          <input
            name="q"
            defaultValue={s.q}
            placeholder="Search title or company"
            className={`${inputClass} rounded-full pl-10`}
            aria-label="Search jobs"
          />
        </form>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Segmented size="sm" items={routeTabs.map((t) => ({ label: t.label, href: href({ route: t.value }), active: t.value === s.route }))} />
          {scored && (
            <Segmented size="sm" items={sortTabs.map((t) => ({ label: t.label, href: href({ sort: t.value }), active: t.value === s.sort }))} />
          )}
          {(needsVisa || s.visa) && (
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="text-xs font-medium text-neutral-500">Visa</span>
              <Segmented size="sm" items={visaTabs.map((t) => ({ label: t.label, href: href({ visa: t.value }), active: t.value === s.visa }))} />
            </div>
          )}
        </div>
        <p className="shrink-0 text-sm text-neutral-500 tabular-nums">
          {data.total} {data.total === 1 ? "job" : "jobs"}
        </p>
      </div>

      <AutoRefresh active={matching} intervalMs={4000} maxMs={60_000} />
      {data.jobs.length === 0 ? (
        <JobsEmpty status={s.status!} filtered={Boolean(s.q || s.route || s.visa)} matching={matching} />
      ) : (
        <ul className="grid gap-3 2xl:grid-cols-2">
          {data.jobs.map((job, n) => (
            <li key={job.id}>
              <JobCard job={job} index={n} notice={profile?.profile.serving_notice ? null : profile?.profile.notice_period_days} />
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-between pt-2 text-sm" aria-label="Pagination">
          {page > 1 ? (
            <Link href={href({ page: String(page - 1) })} className={buttonClass.secondary}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-neutral-500">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={href({ page: String(page + 1) })} className={buttonClass.secondary}>
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}

function JobsEmpty({ status, filtered, matching = false }: { status: string; filtered: boolean; matching?: boolean }) {
  if (matching) {
    return (
      <EmptyState title="Finding your first jobs…">
        <p>
          We&apos;re matching your search against the jobs we already have. If nothing turns up, it&apos;s checked again in
          the next run, within 4 hours.
        </p>
      </EmptyState>
    );
  }
  return (
    <EmptyState title={filtered ? "No jobs match these filters" : status === "new" ? "All caught up" : "Nothing here yet"}>
      {status === "saved" && !filtered && <p>Save jobs with the bookmark button to come back to them. They also show on your Pipeline.</p>}
      {status === "new" && !filtered && (
        <p>
          New jobs arrive every 4 hours. Add or change your searches on the{" "}
          <Link href="/sources" transitionTypes={["nav-tab"]} className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-neutral-100">
            Searches
          </Link>{" "}
          page.
        </p>
      )}
    </EmptyState>
  );
}
