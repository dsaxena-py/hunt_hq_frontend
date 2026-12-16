import { Suspense } from "react";

import {
  fetchNow,
  removeSearchQuery,
  removeWorkdayCompany,
  setSearchQueryEnabled,
  setWorkdayCompanyEnabled,
} from "@/app/actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { SearchQueryForm, WorkdayCompanyForm } from "@/components/SourceForms";
import { Badge, Card, ErrorBox, SkeletonList } from "@/components/ui";
import { apiErrorMessage, listFetchRuns, listSearchQueries, listWorkdayCompanies } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Searches · Hunt HQ" };

const datePostedLabel: Record<string, string> = {
  today: "today",
  "3days": "last 3 days",
  week: "last week",
  month: "last month",
  all: "any time",
};

export default function SourcesPage() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Searches</h1>
            <p className="mt-1 text-sm text-neutral-500">These run every morning. You can also fetch now.</p>
          </div>
          <ActionButton action={fetchNow} variant="primary" pendingText="Starting…">
            Fetch now
          </ActionButton>
        </div>
        <Suspense fallback={<SkeletonList rows={1} />}>
          <FetchRuns />
        </Suspense>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Job board searches</h2>
        <p className="text-sm text-neutral-500">LinkedIn, Indeed, Glassdoor, Monster and more, through JSearch.</p>
        <Suspense fallback={<SkeletonList rows={2} />}>
          <SearchQueries />
        </Suspense>
        <Card>
          <SearchQueryForm />
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Workday companies</h2>
        <p className="text-sm text-neutral-500">
          Companies whose Workday careers site is checked for postings from the last week.
        </p>
        <Suspense fallback={<SkeletonList rows={1} />}>
          <WorkdayCompanies />
        </Suspense>
        <Card>
          <WorkdayCompanyForm />
        </Card>
      </section>
    </div>
  );
}

async function FetchRuns() {
  let runs;
  try {
    runs = (await listFetchRuns(5)).fetch_runs;
  } catch (err) {
    return <ErrorBox title="Couldn't load fetch history" message={apiErrorMessage(err)} />;
  }
  const running = runs.some((r) => !r.finished_at);
  if (runs.length === 0) {
    return <p className="text-sm text-neutral-500">No fetches yet.</p>;
  }
  return (
    <Card className="p-0">
      <AutoRefresh active={running} />
      <ul className="divide-y divide-neutral-100 text-sm dark:divide-neutral-800">
        {runs.map((r) => (
          <li key={r.id} className="space-y-1 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {formatDateTime(r.started_at)}{" "}
                <span className="text-neutral-500">· {r.trigger === "schedule" ? "daily" : "manual"}</span>
              </span>
              {!r.finished_at ? (
                <Badge tone="amber">Running…</Badge>
              ) : (
                <span className="text-neutral-600 dark:text-neutral-400">
                  {r.created} new of {r.found} found
                </span>
              )}
            </div>
            {r.errors && (
              <p className="whitespace-pre-line text-xs text-red-600 dark:text-red-400">{r.errors}</p>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

async function SearchQueries() {
  let items;
  try {
    items = (await listSearchQueries()).search_queries;
  } catch (err) {
    return <ErrorBox title="Couldn't load searches" message={apiErrorMessage(err)} />;
  }
  if (items.length === 0) return <p className="text-sm text-neutral-500">No searches yet. Add one below.</p>;
  return (
    <ul className="space-y-2">
      {items.map((q) => (
        <li key={q.id}>
          <Card className={`flex flex-wrap items-center justify-between gap-3 ${q.enabled ? "" : "opacity-60"}`}>
            <div className="min-w-0">
              <p className="font-medium">{q.query}</p>
              <p className="text-xs text-neutral-500">
                {[
                  `Posted ${datePostedLabel[q.date_posted] ?? q.date_posted}`,
                  q.country.toUpperCase(),
                  q.remote_only && "Remote only",
                  `${q.num_pages} ${q.num_pages === 1 ? "page" : "pages"}`,
                  !q.enabled && "Paused",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <div className="flex gap-1">
              <ActionButton action={setSearchQueryEnabled.bind(null, q.id, !q.enabled)} variant="ghost">
                {q.enabled ? "Pause" : "Resume"}
              </ActionButton>
              <ActionButton
                action={removeSearchQuery.bind(null, q.id)}
                variant="danger"
                confirm={`Delete the search "${q.query}"? Jobs it already found are kept.`}
              >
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
  if (items.length === 0) return <p className="text-sm text-neutral-500">No companies yet.</p>;
  return (
    <ul className="space-y-2">
      {items.map((w) => (
        <li key={w.id}>
          <Card className={`flex flex-wrap items-center justify-between gap-3 ${w.enabled ? "" : "opacity-60"}`}>
            <div className="min-w-0">
              <p className="font-medium">{w.name}</p>
              <p className="truncate text-xs text-neutral-500">
                {[w.search_text && `“${w.search_text}”`, w.careers_url, !w.enabled && "Paused"].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex gap-1">
              <ActionButton action={setWorkdayCompanyEnabled.bind(null, w.id, !w.enabled)} variant="ghost">
                {w.enabled ? "Pause" : "Resume"}
              </ActionButton>
              <ActionButton
                action={removeWorkdayCompany.bind(null, w.id)}
                variant="danger"
                confirm={`Remove ${w.name}? Jobs already found are kept.`}
              >
                Delete
              </ActionButton>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
