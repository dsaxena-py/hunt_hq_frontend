import { ArrowRight, Check, ExternalLink, Plus, RotateCw } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { addCourse, readCoursePage } from "@/app/college-catalog-actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { CourseOfficialFacts, OfficialFacts } from "@/components/college/OfficialData";
import { Fact, Quote } from "@/components/college/PageFacts";
import { Badge, BackLink, Card, ErrorBox, PageTransition, Reveal, SectionTitle, SkeletonList, buttonClass } from "@/components/ui";
import { ApiError, apiErrorMessage, getCourse } from "@/lib/api";
import { collegeCountryName, deadlineLabel, levelLabel } from "@/lib/college";
import type { CourseDetails, CourseView, PageTest } from "@/lib/types";

export const metadata = { title: "Course · Hunt HQ" };

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const host = (u: string) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default function CoursePage({ params }: PageProps<"/college/courses/[id]">) {
  return (
    <PageTransition>
      <Reveal fallback={<SkeletonList rows={4} />}>
        <CourseDetailsView params={params} />
      </Reveal>
    </PageTransition>
  );
}

async function CourseDetailsView({ params }: Pick<PageProps<"/college/courses/[id]">, "params">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  let view: CourseView | undefined;
  let error = "";
  try {
    view = await getCourse(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    error = apiErrorMessage(err);
  }
  if (!view) return <ErrorBox title="Couldn't load this course" message={error} />;
  const { course: c, details: d, university: u } = view;
  const reading = c.detail_status === "reading";
  const read = c.detail_status === "ready";

  return (
    <div className="space-y-6">
      <AutoRefresh active={reading} maxMs={4 * 60_000} />
      <BackLink href={`/college/universities/${u.id}`}>{u.name}</BackLink>
      <header className="space-y-3">
        <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">
          {[levelLabel(c.level), collegeCountryName(u.country)].filter(Boolean).join(" · ")}
        </p>
        <h1 className="text-4xl leading-[1.05] sm:text-5xl">{c.name}</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          <Link href={`/college/universities/${u.id}`} className="underline underline-offset-4">
            {u.name}
          </Link>
          {c.subject && <> · {c.subject}</>}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {view.program_id ? (
            <>
              <Badge tone="green" icon={<Check className="size-3.5" aria-hidden />}>
                On your shortlist
              </Badge>
              <Link href={`/college/programs/${view.program_id}`} transitionTypes={["nav-forward"]} className={buttonClass.secondary}>
                Open in your shortlist
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </>
          ) : (
            <ActionButton action={addCourse.bind(null, c.id)} variant="primary" pendingText="Adding…">
              <Plus className="size-4" aria-hidden />
              Add to my shortlist
            </ActionButton>
          )}
          {c.link && (
            <a href={c.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm underline underline-offset-4">
              Course page
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </div>
      </header>

      {view.note && (
        <p role="status" className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
          {view.note}
        </p>
      )}

      {c.official?.source && <CourseOfficialFacts o={c.official} />}

      {!c.link && c.source === "cricos" ? (
        <Card className="p-5 text-sm text-neutral-600 sm:p-6 dark:text-neutral-400">
          The register doesn&apos;t link to course pages, so entry requirements and deadlines aren&apos;t here yet. Find the course on{" "}
          {u.website ? (
            <a href={u.website} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              {host(u.website)}
            </a>
          ) : (
            "the university's site"
          )}
          , then add it to your shortlist and have its page read there.
        </Card>
      ) : !c.link ? (
        <Card className="p-5 text-sm text-neutral-600 sm:p-6 dark:text-neutral-400">
          The university&apos;s list doesn&apos;t link to a page for this course, so we can&apos;t read its details.{" "}
          {c.listed_on && (
            <a href={c.listed_on} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              See where it&apos;s listed
            </a>
          )}
        </Card>
      ) : reading && !read ? (
        <Card className="flex items-center gap-3 p-5 sm:p-6">
          <Badge tone="blue" dot pulse>
            Reading
          </Badge>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Reading the course page. This takes under a minute; the page updates by itself.</p>
        </Card>
      ) : c.detail_status === "failed" ? (
        <Card className="space-y-3 p-5 sm:p-6">
          <p className="text-sm">{c.detail_error || "Couldn't read the course page."}</p>
          {!view.can_read && <p className="text-sm text-neutral-500">You can try again in a few minutes.</p>}
          {view.can_read && (
            <ActionButton action={readCoursePage.bind(null, c.id)} pendingText="Starting…">
              <RotateCw className="size-4" aria-hidden />
              Try again
            </ActionButton>
          )}
        </Card>
      ) : read ? (
        <Details d={d} />
      ) : (
        <Card className="space-y-3 p-5 sm:p-6">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">We haven&apos;t read this course&apos;s page yet.</p>
          {view.can_read && (
            <ActionButton action={readCoursePage.bind(null, c.id)} pendingText="Starting…">
              Read the course page
            </ActionButton>
          )}
        </Card>
      )}

      {read && c.detail_at && (
        <p className="text-xs text-neutral-500">
          Read from{" "}
          <a href={c.detail_link || c.link} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {host(c.detail_link || c.link)}
          </a>{" "}
          on {longDate(c.detail_at)}. Every detail is quoted from that page; anything it doesn&apos;t state shows as not published. Check the
          university&apos;s site before you apply: details change.
        </p>
      )}

      {u.official?.source === "scorecard" && <OfficialFacts o={u.official} title={`About ${u.name}`} />}
    </div>
  );
}

function Scores({ title, rows, label, hint }: { title: string; rows: PageTest[]; label: string; hint?: string }) {
  return (
    <div>
      <h3 className="text-sm font-medium">{title}</h3>
      {hint && <p className="text-xs text-neutral-500">{hint}</p>}
      {rows.length === 0 ? (
        <p className="mt-1 text-sm text-neutral-500">Not published on the course page</p>
      ) : (
        <ul className="mt-2 space-y-3">
          {rows.map((x, i) => (
            <li key={i} className="text-sm">
              <span className="font-medium">{x.test === "Other" ? x.name : x.test}</span>
              {x.min_score && (
                <span>
                  {" "}
                  · {label} {x.min_score}
                </span>
              )}
              <Quote>{x.quote}</Quote>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Details({ d }: { d: CourseDetails }) {
  return (
    <div className="space-y-6">
      {d.summary?.value && (
        <Card className="p-5 sm:p-6">
          <p className="text-lg leading-relaxed">{d.summary.value}</p>
          {d.summary.quote && d.summary.quote !== d.summary.value && <Quote>{d.summary.quote}</Quote>}
        </Card>
      )}

      <section className="space-y-3">
        <SectionTitle>At a glance</SectionTitle>
        <Card className="p-5 sm:p-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Fact name="Length" q={d.duration} />
            <Fact name="Tuition" q={d.tuition} />
            <Fact name="Cost of living" q={d.living_cost} />
            <Fact name="Intake size" q={d.intake_size} />
            <Fact name="Language" q={d.language} />
            <Fact name="Application fee" q={d.application_fee} />
            <Fact name="Minimum grade" q={d.min_grade} />
          </dl>
        </Card>
      </section>

      <section className="space-y-3">
        <SectionTitle>Scores</SectionTitle>
        <Card className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
          <Scores title="Admitted students' averages" rows={d.averages ?? []} label="average" hint="As the page states them." />
          <Scores title="Minimum scores" rows={d.tests ?? []} label="minimum" />
        </Card>
      </section>

      <section className="space-y-3">
        <SectionTitle>Deadlines and documents</SectionTitle>
        <Card className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <h3 className="text-sm font-medium">Deadlines</h3>
            {d.deadlines?.length ? (
              <ul className="mt-2 space-y-3">
                {d.deadlines.map((x, i) => (
                  <li key={i} className="text-sm">
                    <span className="font-medium">{x.date ? deadlineLabel(x.date) : x.text}</span>
                    {x.label && <span className="text-neutral-500"> · {x.label}</span>}
                    <Quote>{x.quote}</Quote>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-neutral-500">Not published on the course page</p>
            )}
          </div>
          <div>
            <h3 className="text-sm font-medium">Documents</h3>
            {d.documents?.length ? (
              <ul className="mt-2 space-y-3">
                {d.documents.map((x, i) => (
                  <li key={i} className="text-sm">
                    <span className="font-medium">{x.label}</span>
                    {x.count > 1 && <span className="text-neutral-500"> · {x.count}</span>}
                    <Quote>{x.quote}</Quote>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-neutral-500">Not published on the course page</p>
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}
