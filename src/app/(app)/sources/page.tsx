import type { RegionInfo, ResumeSummary } from "@/lib/types";
import { Building2, Eye, MapPin, Pause, Play, RefreshCw, Search, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";

import {
  addSearchQuery,
  removeSearchQuery,
  removeWorkdayCompany,
  setSearchQueryEnabled,
  setWorkdayCompanyEnabled,
} from "@/app/actions";
import { checkWatchNow, removeWatch, setWatchEnabled } from "@/app/feature-actions";
import { BoardSettings } from "@/components/BoardSettings";
import { ActionButton } from "@/components/ActionButton";
import { WatchEditForm, WatchForm } from "@/components/WatchForms";
import { AutoRefresh } from "@/components/AutoRefresh";
import { SearchForm, SearchResumeSelect, WorkdayCompanyForm } from "@/components/SourceForms";
import { EmptyIllustration, SearchIllustration } from "@/components/illustrations";
import {
  Badge,
  Card,
  EmptyState,
  ErrorBox,
  PageHero,
  PageTransition,
  Reveal,
  SectionTitle,
  SkeletonList,
} from "@/components/ui";
import { apiErrorMessage, getPreferences, getProfile, listFetchRuns, listSearchQueries, listWatchlist, listWorkdayCompanies } from "@/lib/api";
import {
  formatDateTime,
  formatEmploymentTypes,
  formatExperience,
  formatSalaryRange,
  formatWorkSite,
  countryName as fullCountryName,
} from "@/lib/format";

export const metadata = { title: "Searches · Hunt HQ" };

const countryName = (code: string) => ({ us: "United States", in: "India" })[code] ?? code.toUpperCase();

/** The add-search form, for the user's market (US or India). */
async function NewSearch() {
  let region: RegionInfo = { region: "us", country: "", known: false };
  let resumes: ResumeSummary[] = [];
  try {
    const profile = await getProfile();
    region = profile.region ?? region;
    resumes = profile.resumes ?? [];
  } catch (err) {
    apiErrorMessage(err); // rethrows redirects; otherwise keep the US default
  }
  if (region.region === "") {
    return (
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        New searches open when Hunt HQ opens in {fullCountryName(region.country) || "your country"}. Ask for it in the note at the top of the page.
      </p>
    );
  }
  return (
    <Card className="anim-rise">
      <SearchForm action={addSearchQuery} defaults={{ country: region.region }} resumes={resumes} />
    </Card>
  );
}

const triggerLabel: Record<string, string> = { schedule: "scheduled", search: "new search", manual: "manual" };

const datePostedLabel: Record<string, string> = {
  today: "today",
  "3days": "last 3 days",
  week: "last week",
  month: "last 10 days",
  all: "last 10 days",
};

export default function SourcesPage() {
  return (
    <PageTransition>
      <div className="space-y-10">
        <PageHero
          eyebrow="Searches"
          title={<>Where we look, <em>while you sleep.</em></>}
          illustration={<SearchIllustration />}
        >
          Your searches are checked every 4 hours. A new or changed search is matched right away against the jobs Hunt HQ
          already has.
        </PageHero>

        <section className="space-y-4">
          <SectionTitle hint="The last five checks for new jobs.">Recent checks</SectionTitle>
          <Reveal fallback={<SkeletonList rows={1} />}>
            <FetchRuns />
          </Reveal>
        </section>

        <section className="space-y-4">
          <SectionTitle hint="LinkedIn, Indeed, Glassdoor, Naukri and more, in the US and India, through JSearch.">Job board searches</SectionTitle>
          <Reveal fallback={<SkeletonList rows={2} />}>
            <SearchQueries />
          </Reveal>
          <Reveal fallback={<SkeletonList rows={1} />}>
            <NewSearch />
          </Reveal>
        </section>

        <section id="watchlist" className="scroll-mt-24 space-y-4">
          <SectionTitle hint="Their careers pages are checked every 20 minutes. New openings that match your roles show up in the bell at the top, and Hunt HQ starts preparing the application.">
            Watched companies
          </SectionTitle>
          <Reveal fallback={<SkeletonList rows={1} />}>
            <Watchlist />
          </Reveal>
        </section>

        <section id="board" className="scroll-mt-24 space-y-4">
          <SectionTitle hint="What shows up on your board and in your inbox.">Board and email</SectionTitle>
          <Reveal fallback={<SkeletonList rows={1} />}>
            <BoardPreferences />
          </Reveal>
        </section>

        <section className="space-y-4">
          <SectionTitle hint="Companies whose Workday careers site is checked for postings from the last week.">
            Workday companies
          </SectionTitle>
          <Reveal fallback={<SkeletonList rows={1} />}>
            <WorkdayCompanies />
          </Reveal>
          <Card className="anim-rise">
            <WorkdayCompanyForm />
          </Card>
        </section>
      </div>
    </PageTransition>
  );
}

async function BoardPreferences() {
  let prefs;
  try {
    prefs = await getPreferences();
  } catch (err) {
    return <ErrorBox title="Couldn't load your settings" message={apiErrorMessage(err)} />;
  }
  return <BoardSettings prefs={prefs} />;
}

async function FetchRuns() {
  let data;
  try {
    data = await listFetchRuns(5);
  } catch (err) {
    return <ErrorBox title="Couldn't load fetch history" message={apiErrorMessage(err)} />;
  }
  const runs = data.fetch_runs;
  const running = runs.some((r) => !r.finished_at);
  const next = data.next_run_at ? `Next check ${formatDateTime(data.next_run_at)}.` : "";
  if (runs.length === 0) {
    return (
      <EmptyState title="No checks yet" illustration={<EmptyIllustration />}>
        Add a search below. {next}
      </EmptyState>
    );
  }
  return (
    <Card className="anim-rise space-y-4">
      <AutoRefresh active={running} />
      {next && <p className="text-sm text-neutral-500">{next}</p>}
      <ol className="relative space-y-4 text-sm before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-neutral-200 dark:before:bg-neutral-800">
        {runs.map((r, i) => (
          <li key={r.id} className="anim-rise relative pl-7" style={{ "--i": i } as CSSProperties}>
            <span
              className={`absolute top-1 left-0 grid size-[15px] place-items-center rounded-full border-2 bg-white dark:bg-neutral-900 ${
                !r.finished_at
                  ? "pulse-dot border-amber-500"
                  : r.errors
                    ? "border-red-400"
                    : "border-emerald-500"
              }`}
              aria-hidden
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-neutral-800 dark:text-neutral-200">
                {formatDateTime(r.started_at)}{" "}
                <span className="font-normal text-neutral-500">· {triggerLabel[r.trigger] ?? r.trigger}</span>
              </span>
              {!r.finished_at ? (
                <Badge tone="amber" dot pulse>
                  Running
                </Badge>
              ) : (
                <span className="text-neutral-600 tabular-nums dark:text-neutral-400">
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">{r.created}</span> new of{" "}
                  {r.found} found
                  {r.filtered > 0 && <span className="text-neutral-500"> · {r.filtered} filtered out</span>}
                </span>
              )}
            </div>
            {r.errors && (
              <p className="mt-1 whitespace-pre-line text-xs text-red-600 dark:text-red-400">{r.errors}</p>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}

async function SearchQueries() {
  let items;
  let resumes: ResumeSummary[] = [];
  try {
    const [data, profile] = await Promise.all([listSearchQueries(), getProfile()]);
    items = data.search_queries;
    resumes = profile.resumes ?? [];
  } catch (err) {
    return <ErrorBox title="Couldn't load searches" message={apiErrorMessage(err)} />;
  }
  if (items.length === 0)
    return <EmptyState title="No searches yet">Add one below, like “Frontend engineer” in the US.</EmptyState>;
  return (
    <ul className="space-y-2">
      {items.map((q, i) => (
        <li key={q.id} className="anim-rise" style={{ "--i": i } as CSSProperties}>
          <Card interactive className={`flex flex-wrap items-center justify-between gap-3 ${q.enabled ? "" : "opacity-60"}`}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                <Search className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 space-y-1.5">
                <p className="truncate font-medium">
                  {q.role || q.query}
                  {q.location && <span className="font-normal text-neutral-500"> · {q.location}</span>}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {formatWorkSite(q.work_site) && (
                    <Badge icon={<MapPin className="size-3" />}>{formatWorkSite(q.work_site)}</Badge>
                  )}
                  {(formatSalaryRange(q.salary_min, q.salary_max, q.country) || q.salary_required) && (
                    <Badge tone="amber">
                      {[formatSalaryRange(q.salary_min, q.salary_max, q.country), q.salary_required && "salary listed"]
                        .filter(Boolean)
                        .join(" · ")}
                    </Badge>
                  )}
                  {formatEmploymentTypes(q.employment_types) && <Badge>{formatEmploymentTypes(q.employment_types)}</Badge>}
                  {formatExperience(q.job_requirements) && <Badge>{formatExperience(q.job_requirements)}</Badge>}
                  <span className="text-xs text-neutral-500">
                    {[
                      `Posted ${datePostedLabel[q.date_posted] ?? q.date_posted}`,
                      countryName(q.country),
                      !q.enabled && "Paused",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
                {resumes.length > 1 && <SearchResumeSelect searchId={q.id} resumeId={q.resume_id} resumes={resumes} />}
              </div>
            </div>
            <div className="flex gap-1">
              <ActionButton action={setSearchQueryEnabled.bind(null, q.id, !q.enabled)} variant="ghost">
                {q.enabled ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
                {q.enabled ? "Pause" : "Resume"}
              </ActionButton>
              <ActionButton
                action={removeSearchQuery.bind(null, q.id)}
                variant="danger"
                confirm={`Delete the search "${q.role || q.query}"? Jobs it already found are kept.`}
              >
                <Trash2 className="size-3.5" aria-hidden />
                Delete
              </ActionButton>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}

async function WorkdayCompanies() {
  let items;
  try {
    items = (await listWorkdayCompanies()).workday_companies;
  } catch (err) {
    return <ErrorBox title="Couldn't load Workday companies" message={apiErrorMessage(err)} />;
  }
  if (items.length === 0)
    return <EmptyState title="No companies yet">Paste a Workday careers link below.</EmptyState>;
  return (
    <ul className="space-y-2">
      {items.map((w, i) => (
        <li key={w.id} className="anim-rise" style={{ "--i": i } as CSSProperties}>
          <Card interactive className={`flex flex-wrap items-center justify-between gap-3 ${w.enabled ? "" : "opacity-60"}`}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                <Building2 className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
              <p className="font-medium">{w.name}</p>
              <p className="truncate text-xs text-neutral-500">
                {[w.search_text && `“${w.search_text}”`, w.careers_url, !w.enabled && "Paused"].filter(Boolean).join(" · ")}
              </p>
              </div>
            </div>
            <div className="flex gap-1">
              <ActionButton action={setWorkdayCompanyEnabled.bind(null, w.id, !w.enabled)} variant="ghost">
                {w.enabled ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
                {w.enabled ? "Pause" : "Resume"}
              </ActionButton>
              <ActionButton
                action={removeWorkdayCompany.bind(null, w.id)}
                variant="danger"
                confirm={`Remove ${w.name}? Jobs already found are kept.`}
              >
                <Trash2 className="size-3.5" aria-hidden />
                Delete
              </ActionButton>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}

const atsName = { greenhouse: "Greenhouse", lever: "Lever", ashby: "Ashby" } as const;

async function Watchlist() {
  let items, max;
  try {
    ({ watchlist: items, max } = await listWatchlist());
  } catch (err) {
    return <ErrorBox title="Couldn't load your watched companies" message={apiErrorMessage(err)} />;
  }
  return (
    <div className="space-y-3">
      {items.length === 0 ? (
        <EmptyState title="No companies yet" illustration={<EmptyIllustration />}>
          Paste a company&apos;s careers page below to hear about new roles within minutes of posting, before they
          reach the job boards.
        </EmptyState>
      ) : (
        <ul className="space-y-2">
          {items.map((w, i) => (
            <li key={w.id} className="anim-rise" style={{ "--i": i } as CSSProperties}>
              <Card className={w.enabled ? "" : "opacity-60"}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                      <Eye className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-medium">
                        {w.name}
                        <Badge>{atsName[w.ats]}</Badge>
                        <Badge tone={w.openings > 0 ? "green" : "neutral"}>
                          {w.openings} matching {w.openings === 1 ? "opening" : "openings"}
                        </Badge>
                      </p>
                      <p className="truncate text-xs text-neutral-500">
                        {[
                          w.keywords ? `“${w.keywords}”` : "Your search roles",
                          w.location && `in ${w.location}`,
                          w.last_checked_at ? `checked ${formatDateTime(w.last_checked_at)}` : "not checked yet",
                          !w.enabled && "Paused",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {w.last_error && <p className="mt-0.5 text-xs text-red-700 dark:text-red-300">{w.last_error}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <ActionButton action={checkWatchNow.bind(null, w.id)} variant="ghost" pendingText="Checking…">
                      <RefreshCw className="size-3.5" aria-hidden />
                      Check now
                    </ActionButton>
                    <ActionButton action={setWatchEnabled.bind(null, w.id, !w.enabled)} variant="ghost">
                      {w.enabled ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
                      {w.enabled ? "Pause" : "Resume"}
                    </ActionButton>
                    <ActionButton
                      action={removeWatch.bind(null, w.id)}
                      variant="danger"
                      confirm={`Stop watching ${w.name}? Jobs already found are kept.`}
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                      Remove
                    </ActionButton>
                  </div>
                </div>
                <details className="group mt-1">
                  <summary className="cursor-pointer list-none text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">Edit roles and location</span>
                    <span className="hidden group-open:inline">Close</span>
                  </summary>
                  <WatchEditForm watch={w} />
                </details>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Card className="anim-rise">
        {items.length >= max ? (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            You&apos;re watching {max} companies, the most an account can. Remove one to add another.
          </p>
        ) : (
          <WatchForm />
        )}
      </Card>
    </div>
  );
}
