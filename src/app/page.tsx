import Link from "next/link";
import { Suspense } from "react";

import { JobCard } from "@/components/JobCard";
import { ErrorBox, SkeletonList, inputClass } from "@/components/ui";
import { apiErrorMessage, listJobs } from "@/lib/api";

const PAGE_SIZE = 30;

const statusTabs = [
  { value: "new", label: "New" },
  { value: "applied", label: "Applied" },
  { value: "skipped", label: "Skipped" },
  { value: "all", label: "All" },
];

const routeTabs = [
  { value: "", label: "All jobs" },
  { value: "auto", label: "Auto apply" },
  { value: "manual", label: "Apply yourself" },
];

type Search = { status?: string; route?: string; q?: string; page?: string };

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default function JobsPage({ searchParams }: PageProps<"/">) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Jobs</h1>
      <Suspense fallback={<SkeletonList />}>
        <JobsView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function JobsView({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  const s: Search = {
    status: first(sp.status) ?? "new",
    route: first(sp.route) ?? "",
    q: first(sp.q) ?? "",
    page: first(sp.page),
  };
  const page = Math.max(1, Number(s.page) || 1);

  const href = (patch: Partial<Search>) => {
    const next = { ...s, page: undefined, ...patch };
    const qs = new URLSearchParams();
    if (next.status && next.status !== "new") qs.set("status", next.status);
    if (next.route) qs.set("route", next.route);
    if (next.q) qs.set("q", next.q);
    if (next.page && next.page !== "1") qs.set("page", next.page);
    const str = qs.toString();
    return str ? `/?${str}` : "/";
  };

  let data;
  try {
    data = await listJobs({
      status: s.status === "all" ? undefined : s.status,
      route: s.route,
      q: s.q,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    });
  } catch (err) {
    return <ErrorBox title="Couldn't load jobs" message={apiErrorMessage(err)} />;
  }
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs items={statusTabs} current={s.status!} href={(v) => href({ status: v })} />
        <form action="/" className="flex gap-2 sm:w-72">
          {s.status !== "new" && <input type="hidden" name="status" value={s.status} />}
          {s.route && <input type="hidden" name="route" value={s.route} />}
          <input name="q" defaultValue={s.q} placeholder="Search title or company" className={inputClass} aria-label="Search jobs" />
        </form>
      </div>
      <div className="flex items-center justify-between gap-3">
        <Tabs items={routeTabs} current={s.route!} href={(v) => href({ route: v })} small />
        <p className="shrink-0 text-sm text-neutral-500">
          {data.total} {data.total === 1 ? "job" : "jobs"}
        </p>
      </div>

      {data.jobs.length === 0 ? (
        <EmptyState status={s.status!} filtered={Boolean(s.q || s.route)} />
      ) : (
        <ul className="space-y-3">
          {data.jobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-between pt-2 text-sm" aria-label="Pagination">
          {page > 1 ? (
            <Link href={href({ page: String(page - 1) })} className="rounded-lg px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-neutral-500">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={href({ page: String(page + 1) })} className="rounded-lg px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800">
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

function Tabs({
  items,
  current,
  href,
  small,
}: {
  items: { value: string; label: string }[];
  current: string;
  href: (value: string) => string;
  small?: boolean;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-lg bg-neutral-100 p-1 dark:bg-neutral-900">
      {items.map((t) => {
        const active = t.value === current;
        return (
          <Link
            key={t.value}
            href={href(t.value)}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-md px-3 ${small ? "py-1 text-xs" : "py-1.5 text-sm"} font-medium transition-colors ${
              active
                ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white"
                : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}

function EmptyState({ status, filtered }: { status: string; filtered: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700">
      <p className="font-medium">{filtered ? "No jobs match these filters" : status === "new" ? "No new jobs" : "Nothing here yet"}</p>
      {status === "new" && !filtered && (
        <p className="mt-1 text-sm text-neutral-500">
          New jobs arrive with the daily fetch. Add searches or fetch now on the{" "}
          <Link href="/sources" className="text-emerald-700 underline dark:text-emerald-400">
            Searches
          </Link>{" "}
          page.
        </p>
      )}
    </div>
  );
}
