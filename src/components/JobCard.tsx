import Link from "next/link";

import { setJobStatus } from "@/app/actions";
import { atsLabel, formatPosted, formatSalary } from "@/lib/format";
import type { Job } from "@/lib/types";

import { ActionButton } from "./ActionButton";
import { Badge, Card } from "./ui";

export function JobCard({ job }: { job: Job }) {
  const salary = formatSalary(job);
  const posted = formatPosted(job.posted_at);
  const location = [job.location, job.is_remote && !/remote/i.test(job.location ?? "") ? "Remote" : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link href={`/jobs/${job.id}`} className="block font-semibold leading-snug hover:underline">
            {job.title}
          </Link>
          <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">
            {job.company}
            {location && <span> · {location}</span>}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {job.apply_route === "auto" ? (
              <Badge tone="green">Auto apply · {atsLabel(job.apply_ats)}</Badge>
            ) : (
              <Badge>Apply yourself · {atsLabel(job.apply_ats)}</Badge>
            )}
            {salary && <Badge tone="blue">{salary}</Badge>}
            {job.status === "applied" && <Badge tone="green">Applied</Badge>}
            {job.status === "skipped" && <Badge tone="amber">Skipped</Badge>}
            <span className="text-xs text-neutral-500">
              {[posted && `Posted ${posted}`, job.publisher && `via ${job.publisher}`].filter(Boolean).join(" · ")}
            </span>
          </div>
        </div>
        <JobActions job={job} />
      </div>
    </Card>
  );
}

export function JobActions({ job }: { job: Job }) {
  return (
    <div className="flex shrink-0 flex-wrap items-start gap-2">
      {job.apply_link && (
        <a
          href={job.apply_link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-3 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Apply ↗
        </a>
      )}
      {job.status === "new" || job.status === "ready" ? (
        <>
          <ActionButton action={setJobStatus.bind(null, job.id, "applied")} pendingText="Saving…">
            Mark applied
          </ActionButton>
          <ActionButton action={setJobStatus.bind(null, job.id, "skipped")} variant="ghost" pendingText="Skipping…">
            Skip
          </ActionButton>
        </>
      ) : (
        <ActionButton action={setJobStatus.bind(null, job.id, "new")} variant="ghost" pendingText="Moving…">
          Move back to New
        </ActionButton>
      )}
    </div>
  );
}
