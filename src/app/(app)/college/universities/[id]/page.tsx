import { ArrowRight, Check, ExternalLink, Plus, RotateCw, Search } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { shortlistUniversity } from "@/app/college-actions";
import { addDegree, readUniversityCourses } from "@/app/college-catalog-actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { Badge, BackLink, Card, EmptyState, ErrorBox, PageTransition, Reveal, SectionTitle, SkeletonList, buttonClass, inputClass } from "@/components/ui";
import { ApiError, apiErrorMessage, getCollegeProfile, getUniversity } from "@/lib/api";
import { TARGET_LEVELS, collegeCountryName, levelLabel } from "@/lib/college";
import { CricosCredit, OfficialFacts, ScorecardCredit, courseFigures, wholeNumber } from "@/components/college/OfficialData";
import type { CourseRow, DegreeField, UniversityView } from "@/lib/types";

export const metadata = { title: "University · Hunt HQ" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const all = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);
const host = (u: string) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default function UniversityPage({ params, searchParams }: PageProps<"/college/universities/[id]">) {
  return (
    <PageTransition>
      <div className="space-y-6">
        <BackLink href="/college/universities">Universities</BackLink>
        <Reveal fallback={<SkeletonList rows={4} />}>
          <UniversityDetails params={params} searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

const LEVEL_ORDER = ["bachelor", "master", "phd", ""];
const levelTitle = (l: string) => (l ? `${levelLabel(l)} courses` : "Other courses");

async function UniversityDetails({ params, searchParams }: Pick<PageProps<"/college/universities/[id]">, "params" | "searchParams">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const sp = await searchParams;
  const q = first(sp.q).trim().slice(0, 100);
  const level = TARGET_LEVELS.some((l) => l.value === first(sp.level)) ? first(sp.level) : "";
  const fields = all(sp.field).map((f) => f.trim().slice(0, 80)).filter(Boolean).slice(0, 5);
  let view: UniversityView | undefined;
  let targetLevel = "";
  let error = "";
  try {
    const [v, p] = await Promise.all([getUniversity(id, { q, level, fields }), getCollegeProfile()]);
    view = v;
    targetLevel = p.profile.target_level;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    error = apiErrorMessage(err);
  }
  if (!view) return <ErrorBox title="Couldn't load this university" message={error} />;
  const u = view.university;
  const status = u.courses_status ?? "";
  const reading = status === "reading";
  const filtered = q !== "" || level !== "" || fields.length > 0;
  const groups = LEVEL_ORDER.map((l) => ({ level: l, courses: view.courses.filter((c) => c.level === l) })).filter((g) => g.courses.length > 0);

  return (
    <div className="space-y-6">
      <AutoRefresh active={reading} maxMs={6 * 60_000} />
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">
          {[u.state && u.state !== "null" ? u.state : "", collegeCountryName(u.country)].filter(Boolean).join(", ")}
        </p>
        <h1 className="text-4xl leading-[1.05] sm:text-5xl">{u.name}</h1>
        {u.website && (
          <a href={u.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm underline underline-offset-4">
            {host(u.website)}
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        )}
      </header>

      {u.official?.source && <OfficialFacts o={u.official} />}

      {view.note && (
        <p role="status" className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
          {view.note}
        </p>
      )}

      <section className="space-y-3">
        <SectionTitle
          hint={
            u.courses_from === "cricos"
              ? "From CRICOS, the Australian Government's register of courses open to overseas students. Fees are for the whole course, in Australian dollars."
              : status === "ready"
                ? "Read from the university's own website. We may miss some courses: check its site, and add one yourself below if it isn't here."
                : undefined
          }
        >
          Courses
        </SectionTitle>

        {reading && view.total === 0 ? (
          <Card className="flex items-center gap-3 p-5 sm:p-6">
            <Badge tone="blue" dot pulse>
              Reading
            </Badge>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Reading the course list from {u.website ? host(u.website) : "the university's site"}. This takes a minute or two; the page updates by itself.
            </p>
          </Card>
        ) : status === "failed" && view.total === 0 ? (
          <Card className="space-y-3 p-5 sm:p-6">
            <p className="text-sm">{u.courses_error || "Couldn't read the course list."}</p>
          {!view.can_read && <p className="text-sm text-neutral-500">You can try again in a few minutes.</p>}
            {view.can_read && (
              <ActionButton action={readUniversityCourses.bind(null, u.id)} pendingText="Starting…">
                <RotateCw className="size-4" aria-hidden />
                Try again
              </ActionButton>
            )}
          </Card>
        ) : view.total === 0 ? (
          <Card className="p-5 text-sm text-neutral-600 sm:p-6 dark:text-neutral-400">
            {u.website ? "We haven't read this university's courses yet." : "We don't have this university's website, so we can't read its courses."} Add a course yourself below.
          </Card>
        ) : (
          <>
            {reading && (
              <p role="status" className="text-sm text-neutral-500">
                Checking the university&apos;s site for changes…
              </p>
            )}
            <form role="search" className="flex flex-wrap items-end gap-2" action={`/college/universities/${u.id}`}>
              <div className="min-w-48 flex-1">
                <label htmlFor="cq" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Find a course
                </label>
                <input id="cq" name="q" type="search" defaultValue={q} maxLength={100} placeholder="Artificial intelligence, MBA, …" className={inputClass} />
              </div>
              <div className="w-44">
                <label htmlFor="level" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Level
                </label>
                <select id="level" name="level" defaultValue={level} className={inputClass}>
                  <option value="">Any level</option>
                  {TARGET_LEVELS.filter((l) => l.value).map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
              {fields.map((f) => (
                <input key={f} type="hidden" name="field" value={f} />
              ))}
              <button type="submit" className={buttonClass.secondary}>
                <Search className="size-4" aria-hidden />
                Filter
              </button>
            </form>
            <p className="text-sm text-neutral-500">
              {filtered ? `${view.courses.length} of ${view.total} courses` : `${view.total} courses`}
              {fields.length > 0 && <> in {fields.join(", ")}</>}
              {filtered && (
                <>
                  {" · "}
                  <Link href={`/college/universities/${u.id}`} className="underline underline-offset-4">
                    Show all
                  </Link>
                </>
              )}
            </p>
            {view.courses.length === 0 ? (
              <EmptyState title="No courses match">Try other words, or show all courses.</EmptyState>
            ) : (
              groups.map((g) => (
                <div key={g.level} className="space-y-2">
                  <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300">{levelTitle(g.level)}</h3>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {g.courses.map((c) => (
                      <CourseItem key={c.id} c={c} />
                    ))}
                  </ul>
                </div>
              ))
            )}
            {u.courses_from === "cricos" && <CricosCredit />}
            {status === "ready" && !!u.courses_pages?.length && (
              <p className="text-xs text-neutral-500">
                Listed on{" "}
                {u.courses_pages.map((p, i) => (
                  <span key={p}>
                    {i > 0 && ", "}
                    <a href={p} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                      {host(p)}
                    </a>
                  </span>
                ))}
                .
              </p>
            )}
          </>
        )}
      </section>

      {view.degrees_total > 0 && <Degrees id={u.id} degrees={view.degrees} total={view.degrees_total} filtered={filtered} />}

      <section className="space-y-3">
        <SectionTitle hint="Add the university and type the program's name yourself.">Course not listed?</SectionTitle>
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">You can fill in the program, its link and deadline on the next page.</p>
          <ActionButton action={shortlistUniversity.bind(null, u.id, targetLevel)} pendingText="Adding…">
            Add {u.name} yourself
          </ActionButton>
        </Card>
      </section>
    </div>
  );
}

function CourseItem({ c }: { c: CourseRow }) {
  return (
    <li className="h-full">
      <Link
        href={`/college/courses/${c.id}`}
        transitionTypes={["nav-forward"]}
        className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white/70 px-4 py-3 transition-colors hover:border-neutral-400 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none dark:border-neutral-800 dark:bg-neutral-900/50 dark:hover:border-neutral-600"
      >
        <span className="min-w-0">
          <span className="line-clamp-2 text-sm font-medium">{c.name}</span>
          {(c.subject || c.program_id || c.official) && (
            <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
              {c.official ? courseFigures(c.official) || c.subject : c.subject}
              {c.program_id && <Badge tone="green">On your shortlist</Badge>}
            </span>
          )}
        </span>
        <ArrowRight className="size-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </li>
  );
}

const DEGREE_LEVELS = ["bachelor", "master", "phd"];

/** US: the fields of study a university awards degrees in, from College Scorecard. */
function Degrees({ id, degrees, total, filtered }: { id: number; degrees: DegreeField[]; total: number; filtered: boolean }) {
  const groups = DEGREE_LEVELS.map((l) => ({ level: l, rows: degrees.filter((d) => d.level === l) })).filter((g) => g.rows.length > 0);
  return (
    <section className="space-y-3">
      <SectionTitle hint="Fields this university awarded degrees in, as it reports them to the US Department of Education. These are fields, not program names: its own programs may be named differently. Adding one puts the field on your shortlist; rename it there to the program’s own name.">
        Degrees by field
      </SectionTitle>
      <p className="text-sm text-neutral-500">
        {filtered ? `${degrees.length} of ${total} fields` : `${total} fields`}
        {filtered && (
          <>
            {" · "}
            <Link href={`/college/universities/${id}`} className="underline underline-offset-4">
              Show all
            </Link>
          </>
        )}
      </p>
      {degrees.length === 0 ? (
        <EmptyState title="No fields match">Try other words, or show all.</EmptyState>
      ) : (
        groups.map((g) => (
          <Card key={g.level} className="overflow-x-auto p-0">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <caption className="px-5 pt-4 pb-2 text-left text-sm font-medium text-neutral-700 dark:text-neutral-300">{levelLabel(g.level)} degrees</caption>
              <thead className="text-xs text-neutral-500">
                <tr className="border-b border-neutral-200 dark:border-neutral-800">
                  <th scope="col" className="px-5 py-2 font-medium">Field</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Awarded a year</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Median earnings, 1 year on</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Median federal loan debt</th>
                  <th scope="col" className="px-5 py-2 text-right font-medium">
                    <span className="sr-only">Shortlist</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map((d) => (
                  <tr key={d.id} className="border-b border-neutral-100 last:border-0 dark:border-neutral-800/60">
                    <th scope="row" className="px-5 py-2 align-top font-normal">
                      {d.title}
                      {d.links.length > 0 && (
                        <ul className="mt-1 space-y-0.5 text-xs">
                          {d.links.map((l) => (
                            <li key={l.url}>
                              <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-[22rem] items-center gap-1 text-neutral-600 underline underline-offset-4 dark:text-neutral-400">
                                <span className="truncate">{l.title || pagePath(l.url)}</span>
                                <ExternalLink className="size-3 shrink-0" aria-hidden />
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </th>
                    <td className="px-3 py-2 text-right align-top tabular-nums">{d.awards ?? "—"}</td>
                    <td className="px-3 py-2 text-right align-top tabular-nums">{d.earnings_median != null ? `$${wholeNumber(d.earnings_median)}` : "—"}</td>
                    <td className="px-3 py-2 text-right align-top tabular-nums">{d.debt_median != null ? `$${wholeNumber(d.debt_median)}` : "—"}</td>
                    <td className="px-5 py-1 text-right align-top whitespace-nowrap">
                      {d.program_id ? (
                        <Link href={`/college/programs/${d.program_id}`} className={buttonClass.ghost} aria-label={`${d.title}: on your shortlist`}>
                          <Check className="size-4" aria-hidden />
                          On shortlist
                        </Link>
                      ) : (
                        <ActionButton action={addDegree.bind(null, d.id)} variant="ghost" pendingText="Adding…" label={`Add ${levelLabel(d.level)} in ${d.title} to your shortlist`}>
                          <Plus className="size-4" aria-hidden />
                          Add
                        </ActionButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))
      )}
      <p className="text-xs text-neutral-500">
        &ldquo;—&rdquo; means College Scorecard doesn&apos;t publish it, often to protect small groups&apos; privacy. Program pages are the university&apos;s own, matched to fields by Hunt HQ; check the page for the program&apos;s name and details. <ScorecardCredit />
      </p>
    </section>
  );
}

/** A page's path, for a link without a title: "/graduate/cs-ms". */
function pagePath(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/$/, "");
  } catch {
    return url;
  }
}
