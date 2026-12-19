import { CircleCheck, CircleAlert, Clock3, Handshake, MessageCircleQuestion, Radar } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { markNoReply } from "@/app/feature-actions";
import { apiErrorMessage, getFreshness } from "@/lib/api";
import { formatPosted } from "@/lib/format";
import type { Freshness, Job } from "@/lib/types";

import { ActionButton } from "./ActionButton";
import { FRESH_TEXT, replyRate } from "./Fresh";
import { OutcomePicker } from "./Outcome";
import { Badge, Card, ErrorBox, buttonClass } from "./ui";

const levelTone = { ok: "green", caution: "amber", likely_ghost: "amber", closed: "neutral" } as const;

/** "Is it still open?": reads the job's board (cached for hours) and lists the signals. */
export async function FreshnessCard({ job }: { job: Job }) {
  let fresh: Freshness | null;
  try {
    ({ freshness: fresh } = await getFreshness(job.id));
  } catch (err) {
    return <ErrorBox title="Couldn't check this job" message={apiErrorMessage(err)} />;
  }
  if (!fresh) return null;
  const text = FRESH_TEXT[fresh.level];
  const signals = fresh.signals ?? [];
  const fc = fresh.forecast;
  return (
    <Card className="anim-rise space-y-3" style={{ "--i": 1 } as CSSProperties}>
      <h2 className="flex items-center gap-2 font-display text-2xl">
        <Radar className="size-5 text-neutral-400" strokeWidth={1.6} aria-hidden />
        Is it still open?
      </h2>
      <div className="space-y-1">
        <Badge tone={levelTone[fresh.level]} dot>
          {text.title}
        </Badge>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{text.blurb}</p>
      </div>
      {signals.length > 0 && (
        <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
          {signals.map((s) => (
            <li key={s.code} className="flex gap-2">
              {s.good ? (
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={1.8} aria-label="Good sign" />
              ) : (
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" strokeWidth={1.8} aria-label="Warning sign" />
              )}
              <span className="min-w-0 break-words">{s.text}</span>
            </li>
          ))}
        </ul>
      )}
      {fc && (
        <p className="flex gap-2 text-sm text-neutral-700 dark:text-neutral-300">
          <Clock3 className="mt-0.5 size-4 shrink-0 text-neutral-400" strokeWidth={1.8} aria-hidden />
          <span>
            {fc.scope === "company" ? `${job.company}'s openings` : "Openings on the careers pages we read"} usually stay up about{" "}
            {fc.median_days} days ({fc.closed} closed).{" "}
            {!fc.days_left
              ? "This one is past that, so apply soon if you're interested."
              : fc.soon
                ? `This one could close within ${fc.days_left} days: apply soon if you're interested.`
                : `This one has been up ${fresh.days_open} days.`}
          </span>
        </p>
      )}
      {signals.length === 0 && !fc && (
        <p className="text-xs text-neutral-500">
          We can only see whether a job is still listed when it&apos;s on a Greenhouse, Lever or Ashby careers page.
        </p>
      )}
      {fresh.checked_at && fresh.listed !== undefined && (
        <p className="text-xs text-neutral-500">Careers page checked {formatPosted(fresh.checked_at)}.</p>
      )}
    </Card>
  );
}

/** For applied jobs: say whether they replied, and how often this employer does. */
export function RepliesCard({ job }: { job: Job }) {
  const r = job.replies;
  const rate = replyRate(r);
  const waiting = job.status === "applied" && !job.outcome;
  return (
    <Card className="anim-rise space-y-3">
      <h2 className="flex items-center gap-2 font-display text-2xl">
        <MessageCircleQuestion className="size-5 text-neutral-400" strokeWidth={1.6} aria-hidden />
        Did they reply?
      </h2>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Tell us what happened{job.applied_at ? ` since you applied ${formatPosted(job.applied_at)}` : ""}. It keeps your report
        right and, counted with other people&apos;s answers (never shown on its own), tells everyone how often {job.company} replies.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <OutcomePicker jobId={job.id} outcome={job.outcome} />
        {waiting && (
          <ActionButton action={markNoReply.bind(null, job.id)} variant="ghost" pendingText="Saving…">
            No reply yet
          </ActionButton>
        )}
      </div>
      {waiting && job.no_reply_at && (
        <p className="text-xs text-neutral-500">You said there was no reply {formatPosted(job.no_reply_at)}.</p>
      )}
      {job.outcome === "offer" && (
        <Link href={`/jobs/${job.id}/offer`} transitionTypes={["nav-forward"]} className={buttonClass.primary}>
          <Handshake className="size-4" strokeWidth={1.8} aria-hidden />
          Plan your negotiation
        </Link>
      )}
      <div className="border-t border-neutral-200/70 pt-3 text-sm dark:border-neutral-800">
        {r && rate !== null ? (
          <p className="text-neutral-700 dark:text-neutral-300">
            Hunt HQ users heard back from {job.company} on <strong>{r.replies}</strong> of <strong>{r.applications}</strong>{" "}
            applications ({Math.round(rate * 100)}%){r.interviews > 0 ? `, ${r.interviews} with an interview` : ""}
            {r.median_days !== undefined ? `. Replies usually came within ${r.median_days} days.` : "."}
          </p>
        ) : (
          <p className="text-neutral-500">Not enough answers yet to say how often {job.company} replies.</p>
        )}
        {r?.mine && r.mine.applications > 0 && (
          <p className="mt-1 text-xs text-neutral-500">
            You: {r.mine.replies} {r.mine.replies === 1 ? "reply" : "replies"} from {r.mine.applications}{" "}
            {r.mine.applications === 1 ? "application" : "applications"} here.
          </p>
        )}
        <Link href="/replies" transitionTypes={["nav-forward"]} className="mt-2 inline-block text-xs font-medium underline-offset-2 hover:underline">
          Reply rates for other companies
        </Link>
      </div>
    </Card>
  );
}
