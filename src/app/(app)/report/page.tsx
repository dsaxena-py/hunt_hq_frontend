import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Clock, Eye, Search } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { DayChart } from "@/components/DayChart";
import { OutcomePicker } from "@/components/Outcome";
import { Badge, Card, EmptyState, ErrorBox, Monogram, PageTransition, Reveal, SectionTitle, SkeletonList, buttonClass } from "@/components/ui";
import { apiErrorMessage, getReport } from "@/lib/api";
import { formatPosted } from "@/lib/format";
import type { Report, ReportStats } from "@/lib/types";
import { EXTENSION } from "@/lib/features";

export const metadata = { title: "Weekly report · Hunt HQ" };

export default function ReportPage({ searchParams }: PageProps<"/report">) {
  return (
    <PageTransition>
      <Reveal fallback={<SkeletonList rows={3} />}>
        <ReportView searchParams={searchParams} />
      </Reveal>
    </PageTransition>
  );
}

const day = (iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  new Date(iso).toLocaleDateString("en-US", opts);
const pct = (n: number, of: number) => (of > 0 ? `${Math.round((n / of) * 100)}%` : "–");

async function ReportView({ searchParams }: { searchParams: PageProps<"/report">["searchParams"] }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.weeks) ? sp.weeks[0] : sp.weeks;
  const weeks = Math.min(104, Math.max(0, Math.floor(Number(raw) || 0)));
  let data;
  try {
    data = await getReport(weeks);
  } catch (err) {
    return <ErrorBox title="Couldn't load your report" message={apiErrorMessage(err)} />;
  }
  const r = data.report;
  const lastDay = new Date(new Date(r.end).getTime() - 1);
  const started = r.first_job_at ? new Date(r.first_job_at) : null;
  const canGoBack = started ? started < new Date(r.start) : false;
  const range = `${day(r.start)} – ${day(lastDay.toISOString(), { month: "short", day: "numeric", year: "numeric" })}`;

  return (
    <div className="space-y-8">
      <section className="anim-rise relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-amber-50/60 px-6 py-7 sm:px-9 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-amber-950/20">
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">Weekly report</p>
            <h1 className="mt-2 text-4xl leading-[1.05] text-neutral-900 sm:text-5xl dark:text-neutral-50">
              {weeks === 0 ? "Your week," : weeks === 1 ? "Last week," : `${weeks} weeks ago,`} <em className="text-neutral-500">in review.</em>
            </h1>
            <p className="mt-3 text-[15px] text-neutral-600 dark:text-neutral-400">{range}</p>
          </div>
          <nav className="flex gap-2" aria-label="Weeks">
            {canGoBack ? (
              <Link href={`/report?weeks=${weeks + 1}`} scroll={false} className={buttonClass.secondary}>
                <ChevronLeft className="size-4" aria-hidden />
                Earlier
              </Link>
            ) : (
              <span className={`${buttonClass.secondary} pointer-events-none opacity-40`} aria-disabled>
                <ChevronLeft className="size-4" aria-hidden />
                Earlier
              </span>
            )}
            {weeks > 0 && (
              <Link href={weeks === 1 ? "/report" : `/report?weeks=${weeks - 1}`} scroll={false} className={buttonClass.secondary}>
                Later
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            )}
          </nav>
        </div>
      </section>

      {!started ? (
        <EmptyState title="Your first report is on its way">
          Once Hunt HQ has found jobs for you, this page shows what you found, sent and heard back each week.
        </EmptyState>
      ) : (
        <>
          <Tiles r={r} />
          <Card className="anim-rise grid gap-8 md:grid-cols-2" style={{ "--i": 2 } as CSSProperties}>
            <DayChart title="New jobs per day" unit={["job", "jobs"]} days={r.days.map((d) => ({ date: d.date, value: d.found }))} />
            <DayChart
              title="Applications per day"
              unit={["application", "applications"]}
              days={r.days.map((d) => ({ date: d.date, value: d.applied }))}
            />
            <details className="text-xs text-neutral-500 md:col-span-2">
              <summary className="cursor-pointer hover:text-neutral-900 dark:hover:text-white">Show as a table</summary>
              <table className="mt-2 w-full max-w-md text-left text-sm tabular-nums">
                <thead className="text-xs text-neutral-500">
                  <tr>
                    <th className="py-1 font-medium">Day</th>
                    <th className="py-1 text-right font-medium">New jobs</th>
                    <th className="py-1 text-right font-medium">Applications</th>
                  </tr>
                </thead>
                <tbody className="text-neutral-700 dark:text-neutral-300">
                  {r.days.map((d) => (
                    <tr key={d.date} className="border-t border-neutral-100 dark:border-neutral-800">
                      <td className="py-1">{day(d.date + "T12:00:00", { weekday: "short", month: "short", day: "numeric" })}</td>
                      <td className="py-1 text-right">{d.found}</td>
                      <td className="py-1 text-right">{d.applied}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="min-w-0 space-y-6">
              <Sources r={r} />
              <Waiting r={r} />
            </div>
            <div className="min-w-0 space-y-6">
              <Funnel r={r} />
              <ResumeCompare r={r} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Delta({ now, before }: { now: number; before: number }) {
  const d = now - before;
  if (d === 0) return <span className="text-xs text-neutral-500">Same as the week before</span>;
  const up = d > 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs ${up ? "text-emerald-700 dark:text-emerald-400" : "text-neutral-500"}`}>
      {up ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}
      {up ? "+" : "−"}
      {Math.abs(d)} vs the week before
    </span>
  );
}

function Tiles({ r }: { r: Report }) {
  const tiles: { label: string; key: keyof ReportStats; note?: ReactNode }[] = [
    { label: "New jobs", key: "found" },
    {
      label: "Applications",
      key: "applied",
      note: r.this.auto_applied > 0 ? `${r.this.auto_applied} sent by the extension` : undefined,
    },
    { label: "Replies", key: "responses", note: r.this.rejections > 0 ? `${r.this.rejections} of them no` : undefined },
    { label: "Interviews", key: "interviews", note: r.this.offers > 0 ? `${r.this.offers} offer${r.this.offers === 1 ? "" : "s"}!` : undefined },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t, i) => (
        <Card key={t.key} className="anim-rise space-y-1" style={{ "--i": i } as CSSProperties}>
          <dt className="text-xs tracking-wide text-neutral-500 uppercase">{t.label}</dt>
          <dd className="text-4xl font-semibold text-neutral-900 dark:text-neutral-50">{r.this[t.key]}</dd>
          <dd>
            <Delta now={r.this[t.key]} before={r.previous[t.key]} />
          </dd>
          {t.note && <dd className="text-xs text-neutral-500">{t.note}</dd>}
        </Card>
      ))}
    </dl>
  );
}

function Sources({ r }: { r: Report }) {
  if (r.sources.length === 0) return null;
  return (
    <section className="space-y-3">
      <SectionTitle hint="Where your jobs come from, ranked by interviews, then replies. Totals since you started.">
        What&apos;s working
      </SectionTitle>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="text-xs text-neutral-500">
            <tr className="border-b border-neutral-100 dark:border-neutral-800">
              <th className="px-5 py-2.5 font-medium">Source</th>
              <th className="px-3 py-2.5 text-right font-medium">This week</th>
              <th className="px-3 py-2.5 text-right font-medium">Applied</th>
              <th className="px-3 py-2.5 text-right font-medium">Replies</th>
              <th className="px-5 py-2.5 text-right font-medium">Interviews</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {r.sources.map((s) => (
              <tr key={`${s.kind}-${s.id ?? s.name}`} className="border-b border-neutral-100 last:border-0 dark:border-neutral-800">
                <td className="px-5 py-2.5">
                  <span className="flex items-center gap-2">
                    {s.kind === "watch" ? (
                      <Eye className="size-3.5 shrink-0 text-neutral-400" aria-label="Watched company" />
                    ) : (
                      <Search className="size-3.5 shrink-0 text-neutral-400" aria-label="Search" />
                    )}
                    <span className="truncate">{s.name}</span>
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">{s.found_week}</td>
                <td className="px-3 py-2.5 text-right">{s.applied}</td>
                <td className="px-3 py-2.5 text-right">
                  {s.responses}
                  {s.applied > 0 && <span className="ml-1 text-xs text-neutral-500">({pct(s.responses, s.applied)})</span>}
                </td>
                <td className="px-5 py-2.5 text-right font-medium">{s.interviews}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  );
}

function Waiting({ r }: { r: Report }) {
  return (
    <section className="space-y-3">
      <SectionTitle
        count={r.waiting_total}
        hint="Applied 10 or more days ago with no reply recorded. Mark what happened, or send a short follow-up."
      >
        Waiting to hear back
      </SectionTitle>
      {r.waiting.length === 0 ? (
        <Card className="text-sm text-neutral-600 dark:text-neutral-400">Nothing waiting. Nice.</Card>
      ) : (
        <ul className="space-y-2">
          {r.waiting.map((w, i) => (
            <li key={w.id} className="anim-rise" style={{ "--i": i } as CSSProperties}>
              <Card className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Monogram name={w.company} logo={w.company_logo} />
                  <div className="min-w-0">
                    <Link href={`/jobs/${w.id}`} className="block truncate font-medium hover:underline">
                      {w.title}
                    </Link>
                    <p className="flex items-center gap-1 text-xs text-neutral-500">
                      {w.company} · <Clock className="size-3" aria-hidden /> applied {formatPosted(w.applied_at)}
                    </p>
                  </div>
                </div>
                <OutcomePicker jobId={w.id} outcome="" size="sm" />
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Funnel({ r }: { r: Report }) {
  const f = r.funnel;
  const steps = [
    { label: "Applied", n: f.applied, rate: null },
    { label: "Got a reply", n: f.responses, rate: pct(f.responses, f.applied) },
    { label: "Interviews", n: f.interviews, rate: pct(f.interviews, f.applied) },
    { label: "Offers", n: f.offers, rate: pct(f.offers, f.applied) },
  ];
  return (
    <section className="space-y-3">
      <SectionTitle hint="Everything since you started.">Your funnel</SectionTitle>
      <Card className="space-y-3">
        {steps.map((s) => (
          <div key={s.label} className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">{s.label}</span>
            <span className="flex items-baseline gap-2">
              {s.rate && <span className="text-xs text-neutral-500">{s.rate} of applied</span>}
              <span className="font-display text-3xl leading-none text-neutral-900 tabular-nums dark:text-neutral-50">{s.n}</span>
            </span>
          </div>
        ))}
        {f.applied > 0 && f.responses === 0 && (
          <p className="border-t border-neutral-100 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
            Record replies on each job&apos;s page (or above) and this fills in.
          </p>
        )}
      </Card>
    </section>
  );
}

function ResumeCompare({ r }: { r: Report }) {
  if (!EXTENSION || r.resume.length === 0) return null;
  const name = { uploaded: "Your uploaded resume", tailored: "Tailored resumes" };
  return (
    <section className="space-y-3">
      <SectionTitle hint="Applications the extension sent, by the resume attached.">Which resume works</SectionTitle>
      <Card className="space-y-3">
        {r.resume.map((x) => (
          <div key={x.choice} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span>{name[x.choice] ?? x.choice}</span>
              <Badge tone={x.choice === "tailored" ? "green" : "neutral"}>{pct(x.responses, x.applied)} replied</Badge>
            </div>
            <p className="text-xs text-neutral-500">
              {x.applied} sent · {x.responses} {x.responses === 1 ? "reply" : "replies"} · {x.interviews}{" "}
              {x.interviews === 1 ? "interview" : "interviews"}
            </p>
          </div>
        ))}
        {r.resume.reduce((a, x) => a + x.applied, 0) < 10 && (
          <p className="border-t border-neutral-100 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
            Early days: with under 10 applications these rates move a lot.
          </p>
        )}
      </Card>
    </section>
  );
}
