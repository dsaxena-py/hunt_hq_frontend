import { ArrowUpRight, Bookmark, BookmarkCheck, Check, EyeOff, MapPin, RotateCcw, Sparkles, Users, X } from "lucide-react";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";

import { setJobStatus } from "@/app/actions";
import { hideJobCompany } from "@/app/feature-actions";
import { atsLabel, formatPosted, formatSalary, formatWorkSite, outcomeLabel } from "@/lib/format";
import type { Job } from "@/lib/types";

import { ActionButton } from "./ActionButton";
import { FreshBadge, RepliesBadge } from "./Fresh";
import { MatchBadge } from "./Match";
import { NoticeBadge } from "./Notice";
import { CapExemptBadge, VisaBadge } from "./Visa";
import { Badge, Card, Monogram, buttonClass } from "./ui";
import { AUTO_LABEL } from "@/lib/features";

export function JobCard({
  job,
  index = 0,
  notice,
}: {
  job: Job;
  index?: number;
  /** The user's notice period in days (India), to flag postings that want less. */
  notice?: number | null;
}) {
  const salary = formatSalary(job);
  const posted = formatPosted(job.posted_at);
  const site = formatWorkSite(job.work_site) ?? (job.is_remote ? "Remote" : null);
  const location = [job.location, site && !new RegExp(site, "i").test(job.location ?? "") ? site : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card interactive className="anim-rise group relative @container h-full" style={{ "--i": Math.min(index, 10) } as CSSProperties}>
      <div className="flex flex-col gap-4 @2xl:flex-row @2xl:items-start @2xl:justify-between">
        <div className="flex min-w-0 gap-4">
          <Monogram name={job.company} logo={job.company_logo} />
          <div className="min-w-0">
            <ViewTransition name={`job-title-${job.id}`} share="morph" default="none">
              <Link
                href={`/jobs/${job.id}`}
                transitionTypes={["nav-forward"]}
                className="block text-[15px] leading-snug font-semibold text-neutral-900 after:absolute after:inset-0 after:rounded-2xl dark:text-neutral-50"
              >
                {job.title}
              </Link>
            </ViewTransition>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">{job.company}</span>
              {location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 text-neutral-400" strokeWidth={1.8} aria-hidden />
                  {location}
                </span>
              )}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <MatchBadge job={job} />
              {job.apply_route === "auto" ? (
                <Badge tone="green" icon={<Sparkles className="size-3" strokeWidth={2} aria-hidden />}>
                  {AUTO_LABEL} · {atsLabel(job.apply_ats)}
                </Badge>
              ) : (
                <Badge>Apply yourself · {atsLabel(job.apply_ats)}</Badge>
              )}
              {salary && <Badge tone="amber">{salary}</Badge>}
              <NoticeBadge days={job.notice_days} mine={notice} />
              <CapExemptBadge job={job} />
              {job.status === "applied" && (
                <Badge tone="ink" icon={<Check className="size-3" strokeWidth={2.4} aria-hidden />}>
                  Applied
                </Badge>
              )}
              {job.outcome && (
                <Badge tone={job.outcome === "rejected" ? "neutral" : job.outcome === "replied" ? "blue" : "green"}>
                  {outcomeLabel(job.outcome)}
                </Badge>
              )}
              <VisaBadge job={job} />
              <FreshBadge job={job} />
              <RepliesBadge job={job} />
              {job.status === "skipped" && <Badge>Skipped</Badge>}
              {job.status === "saved" && (
                <Badge tone="ink" icon={<BookmarkCheck className="size-3" strokeWidth={2.2} aria-hidden />}>
                  Saved
                </Badge>
              )}
              {job.staffing && (
                <Badge icon={<Users className="size-3" strokeWidth={2} aria-hidden />}>Staffing agency</Badge>
              )}
              <span className="text-xs text-neutral-500">
                {[posted && `Posted ${posted}`, job.publisher && `via ${job.publisher}`].filter(Boolean).join(" · ")}
              </span>
            </div>
          </div>
        </div>
        <div className="relative z-10">
          <JobActions job={job} />
        </div>
      </div>
    </Card>
  );
}

/** `withApply` false leaves out Apply and Mark applied (the job page has its own apply options). */
export function JobActions({ job, withApply = true }: { job: Job; withApply?: boolean }) {
  return (
    <div className="flex shrink-0 flex-wrap items-start gap-1.5">
      {withApply && job.apply_link && (
        <a href={job.apply_link} target="_blank" rel="noopener noreferrer" className={buttonClass.primary}>
          Apply
          <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden />
        </a>
      )}
      {job.status === "new" || job.status === "ready" || job.status === "saved" ? (
        <>
          {withApply && (
            <ActionButton action={setJobStatus.bind(null, job.id, "applied")} pendingText="Saving…">
              <Check className="size-4" strokeWidth={2} aria-hidden />
              Mark applied
            </ActionButton>
          )}
          {job.status === "saved" ? (
            <ActionButton action={setJobStatus.bind(null, job.id, "new")} variant="icon" label="Remove from saved" pendingText="Removing…">
              <BookmarkCheck className="size-4" strokeWidth={2} aria-hidden />
            </ActionButton>
          ) : (
            <ActionButton action={setJobStatus.bind(null, job.id, "saved")} variant="icon" label="Save for later" pendingText="Saving…">
              <Bookmark className="size-4" strokeWidth={2} aria-hidden />
            </ActionButton>
          )}
          {job.status !== "saved" && (
            <>
              <ActionButton action={setJobStatus.bind(null, job.id, "skipped")} variant="ghost" pendingText="Skipping…">
                <X className="size-4" strokeWidth={2} aria-hidden />
                Skip
              </ActionButton>
              <ActionButton action={hideJobCompany.bind(null, job.id)} variant="icon" label={`Hide jobs from ${job.company}`} pendingText="Hiding…">
                <EyeOff className="size-4" strokeWidth={2} aria-hidden />
              </ActionButton>
            </>
          )}
        </>
      ) : (
        <ActionButton action={setJobStatus.bind(null, job.id, "new")} variant="ghost" pendingText="Moving…">
          <RotateCcw className="size-4" strokeWidth={2} aria-hidden />
          Move back to New
        </ActionButton>
      )}
    </div>
  );
}
