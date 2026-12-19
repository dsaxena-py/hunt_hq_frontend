import { Check, Lightbulb, Sparkles, Trash2, TrendingUp } from "lucide-react";
import Link from "next/link";

import { deleteMock } from "@/app/feature-actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { MockAnswer, StartMock } from "@/components/MockInterview";
import { BackLink, Badge, Card, ErrorBox, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { ApiError, apiErrorMessage, getJob, listMockInterviews } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Job, MockInterview, MockTurn } from "@/lib/types";

export const metadata = { title: "Mock interview · Hunt HQ" };

type Props = PageProps<"/jobs/[id]/mock">;

export default function MockPage({ params, searchParams }: Props) {
  return (
    <PageTransition>
      <Reveal fallback={<SkeletonList rows={3} />}>
        <Mock params={params} searchParams={searchParams} />
      </Reveal>
    </PageTransition>
  );
}

const categoryLabel: Record<string, string> = {
  behavioral: "Behavioral",
  technical: "Technical",
  role: "About the role",
  motivation: "Why this job",
};

/** Index of the question to answer now: the first not answered yet (or whose feedback failed). */
function currentTurn(turns: MockTurn[]) {
  return turns.findIndex((t) => t.status === "" || t.status === "failed");
}

const score = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

async function Mock({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { id } = await params;
  const sp = await searchParams;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return <ErrorBox title="Job not found" message={`"${id}" is not a job id.`} />;
  let job: Job, res;
  try {
    [job, res] = await Promise.all([getJob(num), listMockInterviews(num)]);
  } catch (err) {
    const notFound = err instanceof ApiError && err.status === 404;
    return <ErrorBox title={notFound ? "Job not found" : "Couldn't load your mock interviews"} message={apiErrorMessage(err)} />;
  }
  const { sessions } = res;
  const wanted = Number(Array.isArray(sp.session) ? sp.session[0] : sp.session);
  const session = sessions.find((s) => s.id === wanted) ?? sessions[0];
  const busy = !!session && (session.status === "preparing" || session.turns.some((t) => t.status === "grading"));

  return (
    <div className="space-y-6">
      <AutoRefresh active={busy} />
      <BackLink href={`/jobs/${job.id}`}>{job.title}</BackLink>
      <section className="anim-rise relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-sky-50/60 px-6 py-7 sm:px-9 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-sky-950/20">
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">Mock interview</p>
            <h1 className="mt-2 text-4xl leading-[1.05] text-neutral-900 sm:text-5xl dark:text-neutral-50">
              {job.title} <em className="text-neutral-500">at {job.company}.</em>
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              Five questions, one at a time. Type your answer and Claude scores it, says what worked, and shows a stronger
              version built only from what you wrote and your resume.
            </p>
          </div>
          {res.ai_enabled && session && session.status !== "preparing" && (
            <StartMock jobId={job.id} label="New session" variant="secondary" />
          )}
        </div>
      </section>

      {!res.ai_enabled ? (
        <ErrorBox title="Mock interviews are off" message="They need ANTHROPIC_API_KEY on the backend." />
      ) : !session ? (
        <Card className="anim-rise space-y-3">
          <p className="text-sm text-neutral-700 dark:text-neutral-300">
            Practice before the real thing. Questions come from your{" "}
            <Link href={`/jobs/${job.id}/interview`} className="underline underline-offset-4">
              interview prep
            </Link>{" "}
            when you have one, or Claude writes them from the posting.
          </p>
          <StartMock jobId={job.id} />
        </Card>
      ) : (
        <Session session={session} />
      )}

      {sessions.length > 1 && (
        <section className="space-y-3">
          <SectionTitle count={sessions.length}>Your sessions</SectionTitle>
          <ul className="divide-y divide-neutral-200/80 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/70 dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900/50">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/jobs/${job.id}/mock?session=${s.id}`}
                  scroll={false}
                  aria-current={s.id === session?.id ? "page" : undefined}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-neutral-50 aria-[current=page]:bg-neutral-100/80 dark:hover:bg-neutral-800/50 dark:aria-[current=page]:bg-neutral-800/70"
                >
                  <span>{formatDateTime(s.created_at)}</span>
                  <SessionBadge session={s} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SessionBadge({ session: s }: { session: MockInterview }) {
  if (s.status === "done")
    return s.score > 0 ? <Badge tone="green">{score(s.score)} / 5</Badge> : <Badge>Done</Badge>;
  if (s.status === "failed") return <Badge tone="amber">Failed</Badge>;
  if (s.status === "preparing") return <Badge tone="blue" pulse>Writing questions</Badge>;
  const answered = s.turns.filter((t) => t.status === "graded" || t.status === "skipped" || t.status === "grading").length;
  return (
    <Badge tone="blue" dot>
      {answered} of {s.turns.length} answered
    </Badge>
  );
}

function Session({ session: s }: { session: MockInterview }) {
  const remove = deleteMock.bind(null, s.id);
  const removeButton = (
    <ActionButton action={remove} variant="ghost" pendingText="Removing…" confirm="Delete this session and its answers?">
      <Trash2 className="size-4" strokeWidth={1.8} aria-hidden />
      Delete session
    </ActionButton>
  );
  if (s.status === "preparing")
    return (
      <Card className="anim-rise flex items-center gap-3 text-sm">
        <Sparkles className="size-5 animate-pulse text-amber-600" strokeWidth={1.8} aria-hidden />
        Claude is writing your questions from the posting. This takes about a minute.
      </Card>
    );
  if (s.status === "failed")
    return (
      <div className="space-y-3">
        <ErrorBox title="Couldn't start this session" message={s.error || "Something went wrong."} />
        <div className="flex flex-wrap gap-2">
          <StartMock jobId={s.job_id} label="Try again" variant="secondary" />
          {removeButton}
        </div>
      </div>
    );

  const now = currentTurn(s.turns);
  const shown = now === -1 ? s.turns : s.turns.slice(0, now + 1);
  const later = now === -1 ? 0 : s.turns.length - now - 1;
  const graded = s.turns.filter((t) => t.status === "graded").length;

  return (
    <div className="space-y-5">
      <ol className="flex items-center gap-1.5" aria-label="Progress">
        {s.turns.map((t, i) => {
          const done = t.status === "graded" || t.status === "skipped";
          return (
            <li
              key={i}
              aria-label={`Question ${i + 1}: ${done ? (t.status === "skipped" ? "skipped" : "answered") : i === now ? "now" : t.status === "grading" ? "reading your answer" : "to come"}`}
              className={`h-1.5 flex-1 rounded-full ${
                t.status === "graded"
                  ? "bg-emerald-500"
                  : t.status === "skipped"
                    ? "bg-neutral-300 dark:bg-neutral-600"
                    : t.status === "grading"
                      ? "animate-pulse bg-sky-400"
                      : i === now
                        ? "bg-neutral-900 dark:bg-neutral-100"
                        : "bg-neutral-200 dark:bg-neutral-800"
              }`}
            />
          );
        })}
      </ol>

      {s.status === "done" && (
        <Card className="anim-rise flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">Session score</p>
            {graded > 0 ? (
              <p className="font-display text-5xl leading-none text-neutral-900 tabular-nums dark:text-neutral-50">
                {score(s.score)}
                <span className="text-2xl text-neutral-400"> / 5</span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">You skipped every question.</p>
            )}
            {graded > 0 && (
              <p className="mt-1 text-xs text-neutral-500">
                Average of {graded === 1 ? "1 answer" : `${graded} answers`}
                {graded < s.turns.length && ", skipped questions left out"}.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <StartMock jobId={s.job_id} label="Practice again" />
            {removeButton}
          </div>
        </Card>
      )}

      <ol className="space-y-4">
        {shown.map((t, i) => (
          <li key={i}>
            <Turn turn={t} index={i} total={s.turns.length} current={i === now} sessionId={s.id} />
          </li>
        ))}
      </ol>

      {later > 0 && (
        <p className="text-sm text-neutral-500">
          {later === 1 ? "1 more question" : `${later} more questions`} after this one.
        </p>
      )}
      {s.status === "active" && <div>{removeButton}</div>}
    </div>
  );
}

function Turn({
  turn: t,
  index,
  total,
  current,
  sessionId,
}: {
  turn: MockTurn;
  index: number;
  total: number;
  current: boolean;
  sessionId: number;
}) {
  return (
    <Card className="anim-rise space-y-4">
      <div className="space-y-1.5">
        <p className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
          <span className="tabular-nums">
            Question {index + 1} of {total}
          </span>
          <Badge>{categoryLabel[t.category] ?? t.category}</Badge>
          {t.status === "skipped" && <Badge>Skipped</Badge>}
        </p>
        <h2 className="font-display text-2xl leading-snug text-neutral-900 dark:text-neutral-50">{t.question}</h2>
      </div>

      {current ? (
        <MockAnswer
          key={`${sessionId}-${index}-${t.status}`}
          id={sessionId}
          index={index}
          defaultAnswer={t.answer}
          error={t.error}
        />
      ) : t.status === "skipped" ? null : (
        <>
          <div className="space-y-1">
            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">Your answer</p>
            <p className="text-sm leading-relaxed whitespace-pre-line text-neutral-700 dark:text-neutral-300">{t.answer}</p>
          </div>
          {t.status === "grading" ? (
            <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
              <Sparkles className="size-4 animate-pulse text-amber-600" strokeWidth={1.8} aria-hidden />
              Claude is reading your answer. Go on to the next question meanwhile.
            </p>
          ) : (
            t.feedback && <Feedback f={t.feedback} />
          )}
        </>
      )}
    </Card>
  );
}

function Feedback({ f }: { f: NonNullable<MockTurn["feedback"]> }) {
  return (
    <div className="space-y-4 rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-800/40">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white font-display text-xl text-neutral-900 tabular-nums ring-1 ring-neutral-200 dark:bg-neutral-900 dark:text-neutral-50 dark:ring-neutral-700">
          {f.score}
          <span className="sr-only"> out of 5</span>
        </span>
        <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{f.summary}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {f.strengths.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">What worked</p>
            <ul className="space-y-1.5 text-sm text-neutral-700 dark:text-neutral-300">
              {f.strengths.map((x, i) => (
                <li key={i} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={2} aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        )}
        {f.improve.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">To improve</p>
            <ul className="space-y-1.5 text-sm text-neutral-700 dark:text-neutral-300">
              {f.improve.map((x, i) => (
                <li key={i} className="flex gap-2">
                  <TrendingUp className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" strokeWidth={1.8} aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {f.stronger && (
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-neutral-500 uppercase">
            <Lightbulb className="size-3.5" strokeWidth={1.8} aria-hidden />A stronger answer
          </p>
          <p className="border-l-2 border-amber-300 pl-3 text-sm leading-relaxed whitespace-pre-line text-neutral-700 dark:border-amber-700 dark:text-neutral-300">
            {f.stronger}
          </p>
          <p className="text-xs text-neutral-500">Fill in the parts in [brackets] with your real details, or leave them out.</p>
        </div>
      )}
    </div>
  );
}
