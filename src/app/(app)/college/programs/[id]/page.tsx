import { AlertTriangle, ExternalLink, FilePen, FileSearch, HandCoins, Mail, RotateCw, Scale, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { readProgramPage, removeProgram } from "@/app/college-actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ProgramCostsForm } from "@/components/college/PlanForms";
import { ProgramEditForm } from "@/components/college/ProgramForms";
import { Checklist, ConfirmDetailsForm } from "@/components/college/ProgramRead";
import { Badge, BackLink, Card, ErrorBox, PageTransition, Reveal, SectionTitle, SkeletonList, buttonClass } from "@/components/ui";
import { ApiError, apiErrorMessage, getProgram } from "@/lib/api";
import { MISSING_COST_LABELS, collegeCountryName, deadlineLabel, essayKindLabel, letterStatusLabel, levelLabel, money, monthsLabel, scholarshipStatusLabel, statusLabel } from "@/lib/college";
import type { ProgramDetails, ProgramView, Quoted, TestCheck } from "@/lib/types";

export const metadata = { title: "Program · Hunt HQ" };

export default function ProgramPage({ params, searchParams }: PageProps<"/college/programs/[id]">) {
  return (
    <PageTransition>
      <div className="space-y-6">
        <BackLink href="/">Shortlist</BackLink>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Program params={params} searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Program({ params, searchParams }: Pick<PageProps<"/college/programs/[id]">, "params" | "searchParams">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const fresh = (await searchParams).new;
  let view: ProgramView | undefined;
  let error = "";
  try {
    view = await getProgram(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    error = apiErrorMessage(err);
  }
  if (!view) return <ErrorBox title="Couldn't load this program" message={error} />;
  const p = view.program;
  const checklist = p.checklist ?? [];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">
          {collegeCountryName(p.country)} · {statusLabel(p.status)}
        </p>
        <h1 className="text-4xl leading-[1.05] sm:text-5xl">{p.university}</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          {[p.program || "Program not set yet", levelLabel(p.level)].filter(Boolean).join(" · ")}
          {p.deadline && <> · Deadline {deadlineLabel(p.deadline)}</>}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {p.link && (
            <a href={p.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap underline underline-offset-4">
              Program page
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
          {p.website && (
            <a href={p.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
              University website
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </div>
      </header>

      {fresh && (
        <p role="status" className="anim-rise rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          {fresh === "link"
            ? "Added to your shortlist. Have the page read below, or fill in the program yourself."
            : "Added to your shortlist. Name the program and add its deadline from the university's website."}
        </p>
      )}

      <PageRead view={view} />

      <section className="space-y-3">
        <SectionTitle hint={p.confirmed_at ? "Built from the details you confirmed. Add your own steps too." : "Confirm the page's details to fill this in, or add your own steps."}>
          Application checklist
        </SectionTitle>
        <Card className="p-5 sm:p-6">
          <Checklist programId={p.id} items={checklist} />
        </Card>
      </section>

      <Docs view={view} />

      <Costs view={view} />

      <section className="space-y-3">
        <SectionTitle>Your details</SectionTitle>
        <Card className="p-5 sm:p-6">
          <ProgramEditForm program={p} />
        </Card>
      </section>

      <div className="flex justify-end">
        <ActionButton action={removeProgram.bind(null, p.id)} variant="danger" pendingText="Removing…" confirm={`Remove ${p.university} from your shortlist?`}>
          <Trash2 className="size-4" aria-hidden />
          Remove from shortlist
        </ActionButton>
      </div>
    </div>
  );
}

/** Reading the program page: start, wait, show what it says and confirm. */
function PageRead({ view }: { view: ProgramView }) {
  const p = view.program;
  const read = readProgramPage.bind(null, p.id);
  const head = (
    <SectionTitle hint="The AI reads only the page you linked and quotes it. Nothing changes until you confirm, and the university's site has the final word.">
      What the program page says
    </SectionTitle>
  );

  if (!p.link) {
    return (
      <section className="space-y-3">
        {head}
        <Card className="p-5 text-sm text-neutral-600 sm:p-6 dark:text-neutral-400">
          Add the program page&apos;s link in your details below, then have it read for deadlines, fees, tests and documents.
        </Card>
      </section>
    );
  }
  if (p.read_status === "reading") {
    return (
      <section className="space-y-3">
        {head}
        <Card className="flex items-center gap-3 p-5 text-sm sm:p-6">
          <AutoRefresh active intervalMs={2500} maxMs={150_000} />
          <span className="size-4 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent" aria-hidden />
          <span role="status">Reading the program page… this takes up to a minute.</span>
        </Card>
      </section>
    );
  }
  const button = (label: string) =>
    view.can_read ? (
      <ActionButton action={read} pendingText="Starting…" variant={p.read_status === "ready" ? "ghost" : "primary"}>
        {p.read_status ? <RotateCw className="size-4" aria-hidden /> : <FileSearch className="size-4" aria-hidden />}
        {label}
      </ActionButton>
    ) : (
      <p className="text-sm text-neutral-500">Reading program pages isn&apos;t available right now.</p>
    );

  if (p.read_status !== "ready") {
    return (
      <section className="space-y-3">
        {head}
        <Card className="space-y-4 p-5 sm:p-6">
          {p.read_status === "failed" ? (
            <p role="alert" className="flex items-start gap-2 text-sm text-red-700 dark:text-red-400">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {p.read_error || "We couldn't read that page."}
            </p>
          ) : (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              The AI reads the page at your link and pulls out the deadlines, fees, tests and documents it states, each with the page&apos;s
              own words, so you can check them. Anything the page doesn&apos;t say stays blank.
            </p>
          )}
          {button(p.read_status === "failed" ? "Try again" : "Read the program page")}
        </Card>
      </section>
    );
  }

  const d = p.details;
  const stale = p.read_link && p.read_link !== p.link;
  return (
    <section className="space-y-3">
      {head}
      <Card className="space-y-6 p-5 sm:p-6">
        {stale && (
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            These details are from an earlier link ({p.read_link}). Read the page again to update them.
          </p>
        )}
        <Details details={d} checks={view.checks ?? []} />
        {empty(d) ? (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            The page didn&apos;t state any deadlines, fees or requirements we could quote. Try the program&apos;s admissions or
            &ldquo;how to apply&rdquo; page instead.
          </p>
        ) : (
          <div className="border-t border-neutral-200/80 pt-5 dark:border-neutral-800">
            {p.confirmed_at && (
              <p className="mb-3 text-sm text-neutral-500">
                You confirmed these on {new Date(p.confirmed_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.
              </p>
            )}
            <ConfirmDetailsForm program={p} />
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
          <span>
            {p.read_at && <>Read {new Date(p.read_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}. </>}
            Pages change: check the dates on the university&apos;s site before you apply.
          </span>
          {button("Read again")}
        </div>
      </Card>
    </section>
  );
}

function empty(d: ProgramDetails) {
  const q = [d.program, d.duration, d.language, d.tuition, d.application_fee, d.min_grade].some((x) => x?.value);
  return !q && !d.deadlines?.length && !d.tests?.length && !d.documents?.length;
}

function Quote({ children }: { children: ReactNode }) {
  return <blockquote className="mt-1 border-l-2 border-neutral-300 pl-3 text-xs leading-relaxed text-neutral-500 italic dark:border-neutral-700">“{children}”</blockquote>;
}

function Fact({ name, q }: { name: string; q?: Quoted }) {
  if (!q?.value) return null;
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-neutral-500 uppercase">{name}</dt>
      <dd className="mt-0.5 text-sm">
        {q.value}
        {q.quote && q.quote !== q.value && <Quote>{q.quote}</Quote>}
      </dd>
    </div>
  );
}

const RESULT: Record<TestCheck["result"], { text: string; tone: "green" | "amber" | "blue" | "neutral" }> = {
  met: { text: "You meet it", tone: "green" },
  below: { text: "Below the minimum", tone: "amber" },
  planned: { text: "Booked, no score yet", tone: "blue" },
  missing: { text: "Not in your profile", tone: "neutral" },
  unknown: { text: "Compare yourself", tone: "neutral" },
};

function Details({ details: d, checks }: { details: ProgramDetails; checks: TestCheck[] }) {
  const check = (test: string) => checks.find((c) => c.test === test);
  return (
    <div className="space-y-6">
      <dl className="grid gap-4 sm:grid-cols-2">
        <Fact name="Program" q={d.program} />
        <Fact name="Duration" q={d.duration} />
        <Fact name="Language" q={d.language} />
        <Fact name="Tuition" q={d.tuition} />
        <Fact name="Application fee" q={d.application_fee} />
        <Fact name="Minimum grade" q={d.min_grade} />
      </dl>
      {!!d.deadlines?.length && (
        <div>
          <h3 className="text-sm font-medium">Deadlines</h3>
          <ul className="mt-2 space-y-3">
            {d.deadlines.map((x, i) => (
              <li key={i} className="text-sm">
                <span className="font-medium">{x.date ? deadlineLabel(x.date) : x.text}</span>
                {x.label && <span className="text-neutral-500"> · {x.label}</span>}
                <Quote>{x.quote}</Quote>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!!d.tests?.length && (
        <div>
          <h3 className="text-sm font-medium">Tests</h3>
          <ul className="mt-2 space-y-3">
            {d.tests.map((x, i) => {
              const c = x.test === "Other" ? undefined : check(x.test);
              const r = c ? RESULT[c.result] : null;
              return (
                <li key={i} className="text-sm">
                  <span className="font-medium">{x.test === "Other" ? x.name : x.test}</span>
                  {x.min_score && <span> · minimum {x.min_score}</span>}
                  {r && (
                    <span className="ml-2 inline-flex">
                      <Badge tone={r.tone}>
                        {r.text}
                        {c?.yours && c.result !== "missing" && <> ({c.yours})</>}
                      </Badge>
                    </span>
                  )}
                  <Quote>{x.quote}</Quote>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {!!d.documents?.length && (
        <div>
          <h3 className="text-sm font-medium">Documents</h3>
          <ul className="mt-2 space-y-3">
            {d.documents.map((x, i) => (
              <li key={i} className="text-sm">
                <span className="font-medium">{x.label}</span>
                {x.count > 1 && <span className="text-neutral-500"> · {x.count}</span>}
                <Quote>{x.quote}</Quote>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}


/** The program's essays and recommendation letters. */
function Docs({ view }: { view: ProgramView }) {
  const p = view.program;
  return (
    <section className="space-y-3">
      <SectionTitle>Essays and letters</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3 p-5">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            <FilePen className="size-4 text-neutral-400" aria-hidden />
            Essays
          </h3>
          {view.essays.length === 0 ? (
            <p className="text-sm text-neutral-500">None for this program yet.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {view.essays.map((e) => (
                <li key={e.id}>
                  <Link href={`/college/essays/${e.id}`} className="underline underline-offset-4">
                    {e.title}
                  </Link>
                  <span className="text-neutral-500">
                    {" "}
                    · {essayKindLabel(e.kind)} · {e.words} words
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/college/essays?program=${p.id}#new`} className={`${buttonClass.ghost} -ml-3`}>
            Start an essay for this program
          </Link>
        </Card>
        <Card className="space-y-3 p-5">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            <Mail className="size-4 text-neutral-400" aria-hidden />
            Recommendation letters
          </h3>
          {view.letters.length === 0 ? (
            <p className="text-sm text-neutral-500">No letters tracked for this program.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {view.letters.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-2">
                  <span>{l.name}</span>
                  <Badge tone={l.status === "submitted" ? "green" : l.status === "agreed" ? "blue" : "neutral"}>{letterStatusLabel(l.status)}</Badge>
                </li>
              ))}
            </ul>
          )}
          <Link href="/college/letters" className={`${buttonClass.ghost} -ml-3`}>
            Manage letters
          </Link>
        </Card>
      </div>
    </section>
  );
}

/** What the program costs, its scholarships, and the date to answer an offer by. */
function Costs({ view }: { view: ProgramView }) {
  const p = view.program;
  const o = view.offer;
  const pageTuition = p.read_status === "ready" && p.details.tuition?.value ? p.details.tuition.value : undefined;
  return (
    <section id="costs" className="scroll-mt-24 space-y-3">
      <SectionTitle hint="Your own numbers, per year, in one currency. They're used only to compare your offers.">Costs and funding</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <Card className="p-5 sm:p-6">
          <ProgramCostsForm program={p} pageTuition={pageTuition} />
        </Card>
        <Card className="space-y-4 p-5">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <Scale className="size-4 text-neutral-400" aria-hidden />
              {o.months ? `For ${monthsLabel(o.months)}` : "In total"}
            </h3>
            {o.net != null ? (
              <>
                <p className="mt-1 font-display text-3xl">{money(o.net, o.currency)}</p>
                <p className="text-sm text-neutral-500">
                  {money(o.tuition, o.currency)} tuition + {money(o.living, o.currency)} living
                  {o.funding > 0 && <> − {money(o.funding, o.currency)} scholarships</>}
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-neutral-500">Add the {o.missing.map((m) => MISSING_COST_LABELS[m] ?? m).join(", ")} to see the total.</p>
            )}
          </div>
          <div className="space-y-2">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <HandCoins className="size-4 text-neutral-400" aria-hidden />
              Scholarships
            </h3>
            {view.scholarships.length === 0 ? (
              <p className="text-sm text-neutral-500">None tied to this program.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {view.scholarships.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2">
                    <span>
                      {s.name}
                      {s.amount != null && <span className="text-neutral-500"> · {money(s.amount, s.currency)}{s.per === "year" ? " a year" : ""}</span>}
                    </span>
                    <Badge tone={s.status === "awarded" ? "green" : "neutral"}>{scholarshipStatusLabel(s.status)}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            <Link href="/college/scholarships" className={`${buttonClass.ghost} -ml-3`}>
              Scholarships
            </Link>
            <Link href={`/college/compare`} className={buttonClass.ghost}>
              Compare offers
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
