import { CheckSquare, HelpCircle, Lightbulb, MessagesSquare, RefreshCw, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { startInterviewPrep } from "@/app/feature-actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { BackLink, Badge, Card, ErrorBox, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { ApiError, apiErrorMessage, getInterviewPrep, getJob } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { InterviewPack, Job, PrepCategory } from "@/lib/types";

export const metadata = { title: "Interview prep · Hunt HQ" };

export default function InterviewPage({ params }: PageProps<"/jobs/[id]/interview">) {
  return (
    <PageTransition>
      <Reveal fallback={<SkeletonList rows={3} />}>
        <Interview params={params} />
      </Reveal>
    </PageTransition>
  );
}

const categoryLabel: Record<PrepCategory, string> = {
  behavioral: "Behavioral",
  technical: "Technical",
  role: "About the role",
  motivation: "Why this job",
};
const categoryOrder: PrepCategory[] = ["behavioral", "technical", "role", "motivation"];

async function Interview({ params }: { params: PageProps<"/jobs/[id]/interview">["params"] }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return <ErrorBox title="Job not found" message={`"${id}" is not a job id.`} />;
  let job: Job, res;
  try {
    [job, res] = await Promise.all([getJob(num), getInterviewPrep(num)]);
  } catch (err) {
    const notFound = err instanceof ApiError && err.status === 404;
    return <ErrorBox title={notFound ? "Job not found" : "Couldn't load the interview prep"} message={apiErrorMessage(err)} />;
  }
  const prep = res.prep;
  const writing = res.running || prep?.status === "preparing";
  const start = startInterviewPrep.bind(null, job.id);

  return (
    <div className="space-y-6">
      <AutoRefresh active={writing} />
      <BackLink href={`/jobs/${job.id}`}>{job.title}</BackLink>
      <section className="anim-rise relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-amber-50/60 px-6 py-7 sm:px-9 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-amber-950/20">
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">Interview prep</p>
            <h1 className="mt-2 text-4xl leading-[1.05] text-neutral-900 sm:text-5xl dark:text-neutral-50">
              {job.title} <em className="text-neutral-500">at {job.company}.</em>
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              Likely questions from the posting, practice stories built only from your resume, and questions to ask them.
              Ready to try them out?{" "}
              <Link href={`/jobs/${job.id}/mock`} className="font-medium text-neutral-900 underline underline-offset-4 dark:text-neutral-100">
                Take a mock interview
              </Link>
            </p>
          </div>
          {prep?.status === "ready" && !writing && (
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <ActionButton action={start} pendingText="Starting…" variant="ghost" confirm="Write the prep again? This replaces the current one.">
                <RefreshCw className="size-4" strokeWidth={1.8} aria-hidden />
                Write again
              </ActionButton>
              <span className="text-xs text-neutral-500">Written {formatDateTime(prep.updated_at)}</span>
            </div>
          )}
        </div>
      </section>

      {!res.ai_enabled ? (
        <ErrorBox title="Interview prep is off" message="It needs ANTHROPIC_API_KEY on the backend." />
      ) : writing ? (
        <Card className="anim-rise flex items-center gap-3 text-sm">
          <Sparkles className="size-5 animate-pulse text-amber-600" strokeWidth={1.8} aria-hidden />
          Claude is reading the posting{prep?.used_resume ? " and your resume" : ""}. This takes about a minute.
        </Card>
      ) : !prep ? (
        <Card className="anim-rise space-y-3">
          <p className="text-sm text-neutral-700 dark:text-neutral-300">
            Get ready in one place: what they&apos;ll likely ask and why, practice answers drawn from your own experience
            (with the details you should add), and smart questions to ask at the end.
          </p>
          <ActionButton action={start} pendingText="Starting…" variant="primary">
            <MessagesSquare className="size-4" strokeWidth={1.8} aria-hidden />
            Write my interview prep
          </ActionButton>
        </Card>
      ) : prep.status === "failed" ? (
        <div className="space-y-3">
          <ErrorBox title="Couldn't write the prep" message={prep.error || "Something went wrong."} />
          <ActionButton action={start} pendingText="Starting…">
            Try again
          </ActionButton>
        </div>
      ) : (
        <Pack pack={prep.pack} usedResume={prep.used_resume} />
      )}
    </div>
  );
}

// Packs written before the backend filled empty lists can hold null.
function normalize(p: InterviewPack): InterviewPack {
  return {
    company_brief: p.company_brief ?? "",
    role_focus: p.role_focus ?? [],
    questions: (p.questions ?? []).map((q) => ({ ...q, stories: q.stories ?? [] })),
    stories: (p.stories ?? []).map((st) => ({ ...st, gaps: st.gaps ?? [] })),
    questions_to_ask: p.questions_to_ask ?? [],
    checklist: p.checklist ?? [],
  };
}

function Pack({ pack: raw, usedResume }: { pack: InterviewPack; usedResume: boolean }) {
  const pack = normalize(raw);
  const groups = categoryOrder
    .map((c) => ({ c, qs: pack.questions.map((q, i) => ({ ...q, i })).filter((q) => q.category === c) }))
    .filter((g) => g.qs.length > 0);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        {pack.company_brief && (
          <Card className="anim-rise space-y-3">
            <h2 className="font-display text-2xl">From the posting</h2>
            <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{pack.company_brief}</p>
            {pack.role_focus.length > 0 && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-neutral-500 uppercase">
                  <Target className="size-3.5" strokeWidth={1.8} aria-hidden />
                  What they&apos;ll likely assess
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {pack.role_focus.map((f) => (
                    <Badge key={f} tone="amber">
                      {f}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )}

        <section className="space-y-3">
          <SectionTitle count={pack.questions.length} hint="Open a question for why they'd ask it and what a strong answer covers.">
            Likely questions
          </SectionTitle>
          {groups.map(({ c, qs }) => (
            <div key={c} className="space-y-2">
              <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">{categoryLabel[c]}</p>
              {qs.map((q, n) => (
                <details
                  key={q.i}
                  className="anim-rise group rounded-2xl border border-neutral-200/80 bg-white/80 open:shadow-sm dark:border-neutral-800 dark:bg-neutral-900/70"
                  style={{ "--i": n } as CSSProperties}
                >
                  <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-3 text-sm font-medium text-neutral-900 dark:text-neutral-100 [&::-webkit-details-marker]:hidden">
                    <HelpCircle className="mt-0.5 size-4 shrink-0 text-neutral-400" strokeWidth={1.8} aria-hidden />
                    <span className="flex-1">{q.question}</span>
                    <span className="text-neutral-400 transition group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </summary>
                  <div className="space-y-2 px-4 pb-4 pl-11 text-sm text-neutral-700 dark:text-neutral-300">
                    {q.why && (
                      <p>
                        <span className="font-medium">Why they ask:</span> {q.why}
                      </p>
                    )}
                    {q.tips && (
                      <p className="flex gap-2 rounded-xl bg-amber-50/80 px-3 py-2 dark:bg-amber-950/30">
                        <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" strokeWidth={1.8} aria-hidden />
                        {q.tips}
                      </p>
                    )}
                    {q.stories.length > 0 && (
                      <p className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
                        Practice story:
                        {q.stories.map((s) => (
                          <Link
                            key={s}
                            href={`#story-${s}`}
                            className="rounded-full bg-neutral-100 px-2 py-0.5 font-medium text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200"
                          >
                            {pack.stories[s]?.title}
                          </Link>
                        ))}
                      </p>
                    )}
                  </div>
                </details>
              ))}
            </div>
          ))}
        </section>

        <section className="space-y-3">
          <SectionTitle
            count={pack.stories.length}
            hint="Built only from your resume. Fill in the gaps out loud: real numbers make answers stick."
          >
            Practice stories
          </SectionTitle>
          {!usedResume ? (
            <Card className="text-sm text-neutral-600 dark:text-neutral-400">
              Upload your resume on the{" "}
              <Link href="/profile" className="font-medium underline underline-offset-2">
                profile page
              </Link>{" "}
              and write the prep again to get practice stories from your own experience.
            </Card>
          ) : pack.stories.length === 0 ? (
            <Card className="text-sm text-neutral-600 dark:text-neutral-400">No stories this time.</Card>
          ) : (
            <div className="grid gap-3 xl:grid-cols-2">
              {pack.stories.map((st, i) => (
                <Card key={i} id={`story-${i}`} className="anim-rise scroll-mt-24 space-y-3" style={{ "--i": i } as CSSProperties}>
                  <div>
                    <h3 className="font-display text-xl text-neutral-900 dark:text-neutral-100">{st.title}</h3>
                    <p className="text-xs text-neutral-500">From: {st.source}</p>
                  </div>
                  <dl className="space-y-2 text-sm">
                    {(
                      [
                        ["Situation", st.situation],
                        ["Task", st.task],
                        ["Action", st.action],
                        ["Result", st.result],
                      ] as const
                    ).map(([k, v]) =>
                      v ? (
                        <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-2">
                          <dt className="text-xs font-medium tracking-wide text-neutral-500 uppercase">{k}</dt>
                          <dd className="text-neutral-700 dark:text-neutral-300">{v}</dd>
                        </div>
                      ) : null,
                    )}
                  </dl>
                  {st.gaps.length > 0 && (
                    <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/60 px-3 py-2 text-sm dark:border-amber-800 dark:bg-amber-950/30">
                      <p className="text-xs font-medium text-amber-900 dark:text-amber-200">Add before the interview</p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-amber-900 dark:text-amber-200">
                        {st.gaps.map((g) => (
                          <li key={g}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        {pack.questions_to_ask.length > 0 && (
          <Card className="anim-rise space-y-2">
            <h2 className="font-display text-2xl">Ask them</h2>
            <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
              {pack.questions_to_ask.map((q) => (
                <li key={q} className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden />
                  {q}
                </li>
              ))}
            </ul>
          </Card>
        )}
        {pack.checklist.length > 0 && (
          <Card className="anim-rise space-y-2" style={{ "--i": 1 } as CSSProperties}>
            <h2 className="font-display text-2xl">Before you go</h2>
            <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
              {pack.checklist.map((c) => (
                <li key={c} className="flex gap-2">
                  <CheckSquare className="mt-0.5 size-4 shrink-0 text-neutral-400" strokeWidth={1.8} aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
          </Card>
        )}
        <p className="px-1 text-xs text-neutral-500">
          Written by Claude from the job posting and your resume. It never adds experience you don&apos;t have; check
          every story before you use it.
        </p>
      </aside>
    </div>
  );
}
