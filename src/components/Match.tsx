import { Target } from "lucide-react";

import type { Job } from "@/lib/types";

import { Badge, Card } from "./ui";

/** Strong, good or some: the words that go with a score. */
export function matchLevel(score: number) {
  if (score >= 70) return { label: "Strong match", tone: "green" as const };
  if (score >= 45) return { label: "Good match", tone: "blue" as const };
  return { label: "Some match", tone: "neutral" as const };
}

/** "82% match" on a job card, with the skills behind it as a tooltip. */
export function MatchBadge({ job }: { job: Job }) {
  if (job.match_score == null) return null;
  const hits = job.match_hits ?? [];
  const missing = job.match_missing ?? [];
  const why = [hits.length ? `Your resume shows: ${hits.join(", ")}` : "", missing.length ? `Not on your resume: ${missing.join(", ")}` : ""]
    .filter(Boolean)
    .join(". ");
  return (
    <span title={why || undefined} className="inline-flex">
      <Badge tone={matchLevel(job.match_score).tone} icon={<Target className="size-3" strokeWidth={2} aria-hidden />}>
        {job.match_score}% match
      </Badge>
      {why && <span className="sr-only">. {why}</span>}
    </span>
  );
}

/** The match score on the job page: what lines up and what's missing. */
export function MatchCard({ job }: { job: Job }) {
  if (job.match_score == null) return null;
  const hits = job.match_hits ?? [];
  const missing = job.match_missing ?? [];
  const level = matchLevel(job.match_score);
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl text-neutral-900 dark:text-neutral-50">
          {job.match_score}% <span className="text-neutral-500">match</span>
        </h2>
        <Badge tone={level.tone}>{level.label}</Badge>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200/80 dark:bg-neutral-800" aria-hidden>
        <div className="h-full rounded-full bg-neutral-900 dark:bg-neutral-100" style={{ width: `${job.match_score}%` }} />
      </div>
      {hits.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">On your resume</p>
          <ul className="flex flex-wrap gap-1.5">
            {hits.map((s) => (
              <li key={s}>
                <Badge tone="green">{s}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
      {missing.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">Asked for, not on your resume</p>
          <ul className="flex flex-wrap gap-1.5">
            {missing.map((s) => (
              <li key={s}>
                <Badge>{s}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs text-neutral-500">
        Worked out from the skills in the posting and on your resume, and how close the title is to yours. If you have a skill
        that&apos;s missing, add it to your resume, or check your resume against this job below.
      </p>
    </Card>
  );
}
