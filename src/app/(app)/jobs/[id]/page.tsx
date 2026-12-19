import { ArrowUpRight, CalendarDays, Clock, MapPin, MessagesSquare, Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";

import { ApplyOptions } from "@/components/ApplyOptions";
import { AutoRefresh } from "@/components/AutoRefresh";
import { FollowUpDraftView } from "@/components/FollowUps";
import { JobActions } from "@/components/JobCard";
import { MatchCard } from "@/components/Match";
import { NoticeBadge } from "@/components/Notice";
import { OutcomePicker } from "@/components/Outcome";
import { ResumeCoach } from "@/components/ResumeCoach";
import { CapExemptBadge, VisaCard, WagesCard } from "@/components/Visa";
import { BackLink, Badge, Card, ErrorBox, Monogram, PageTransition, Reveal, SkeletonList, buttonClass } from "@/components/ui";
import { ApiError, apiErrorMessage, getAutoApplyOptions, getFollowUp, getJob, getProfile } from "@/lib/api";
import type { Job } from "@/lib/types";
import { atsLabel, formatDay, formatPosted, formatSalary, formatWorkSite } from "@/lib/format";

export default function JobPage({ params }: PageProps<"/jobs/[id]">) {
  return (
    <PageTransition>
      <div className="space-y-5">
        <BackLink href="/">All jobs</BackLink>
        <Reveal fallback={<SkeletonList rows={2} />}>
          <JobDetails params={params} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function JobDetails({ params }: { params: PageProps<"/jobs/[id]">["params"] }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return <ErrorBox title="Job not found" message={`"${id}" is not a job id.`} />;

  let job,
    needsSponsorship: boolean | null = null,
    myNotice: number | null = null;
  try {
    let profile;
    [job, profile] = await Promise.all([getJob(num), getProfile().then((p) => p.profile)]);
    needsSponsorship = profile.needs_sponsorship;
    myNotice = profile.serving_notice ? null : profile.notice_period_days;
  } catch (err) {
    const notFound = err instanceof ApiError && err.status === 404;
    return <ErrorBox title={notFound ? "Job not found" : "Couldn't load this job"} message={apiErrorMessage(err)} />;
  }

  const salary = formatSalary(job);
  const posted = formatPosted(job.posted_at);
  const highlights = Object.entries(job.highlights ?? {}).filter(([, items]) => Array.isArray(items) && items.length);

  return (
    <div className="space-y-4">
      <section className="anim-rise relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-amber-50/60 p-6 sm:p-8 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-amber-950/20">
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
          <Monogram name={job.company} logo={job.company_logo} size="lg" />
          <div className="min-w-0 flex-1">
            <ViewTransition name={`job-title-${job.id}`} share="morph" default="none">
              <h1 className="text-3xl leading-tight text-neutral-900 sm:text-4xl dark:text-neutral-50">{job.title}</h1>
            </ViewTransition>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600 dark:text-neutral-400">
              <span className="font-medium text-neutral-800 dark:text-neutral-200">
                {job.company_website ? (
                  <a href={job.company_website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {job.company}
                  </a>
                ) : (
                  job.company
                )}
              </span>
              {(job.location || job.is_remote) && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" strokeWidth={1.8} aria-hidden />
                  {[job.location, job.is_remote && !/remote/i.test(job.location ?? "") ? "Remote" : null].filter(Boolean).join(" · ")}
                </span>
              )}
              {posted && (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5" strokeWidth={1.8} aria-hidden />
                  Posted {posted}
                </span>
              )}
              {job.employment_type && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" strokeWidth={1.8} aria-hidden />
                  {job.employment_type}
                </span>
              )}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {job.apply_route === "auto" ? (
                <Badge tone="green" icon={<Sparkles className="size-3" strokeWidth={2} aria-hidden />}>
                  Auto apply · {atsLabel(job.apply_ats)}
                </Badge>
              ) : (
                <Badge>Apply yourself · {atsLabel(job.apply_ats)}</Badge>
              )}
              {formatWorkSite(job.work_site) && <Badge tone="blue">{formatWorkSite(job.work_site)}</Badge>}
              {salary && <Badge tone="amber">{salary}</Badge>}
              <NoticeBadge days={job.notice_days} mine={myNotice} />
              <CapExemptBadge job={job} />
              {job.status !== "new" && (
                <Badge tone={job.status === "skipped" ? "neutral" : "ink"}>
                  {job.status[0].toUpperCase() + job.status.slice(1)}
                </Badge>
              )}
            </div>
            <div className="mt-6">
              <JobActions job={job} withApply={false} />
            </div>
            {job.status === "applied" && (
              <div className="mt-5 space-y-2 border-t border-neutral-200/70 pt-4 dark:border-neutral-800">
                <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
                  What happened{job.applied_at ? ` · applied ${formatPosted(job.applied_at)}` : ""}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <OutcomePicker jobId={job.id} outcome={job.outcome} />
                  {(job.outcome === "interview" || job.outcome === "replied") && (
                    <Link href={`/jobs/${job.id}/interview`} transitionTypes={["nav-forward"]} className={buttonClass.primary}>
                      <MessagesSquare className="size-4" strokeWidth={1.8} aria-hidden />
                      Prepare for the interview
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Reveal fallback={<SkeletonList rows={1} />}>
        <ApplyPanel job={job} />
      </Reveal>

      {job.status === "applied" && !job.outcome && (
        <Reveal fallback={<SkeletonList rows={1} />}>
          <FollowUpCard jobId={job.id} />
        </Reveal>
      )}

      <Reveal fallback={<SkeletonList rows={1} />}>
        <ResumeCoach jobId={job.id} />
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-4">
          {highlights.map(([heading, items], n) => (
            <Card key={heading} className="anim-rise" style={{ "--i": n + 1 } as CSSProperties}>
              <h2 className="font-display text-2xl">{heading}</h2>
              <ul className="mt-3 space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
                {items.map((item, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          ))}

          {job.description && (
            <Card className="anim-rise" style={{ "--i": highlights.length + 1 } as CSSProperties}>
              <h2 className="font-display text-2xl">About the role</h2>
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-neutral-700 dark:text-neutral-300">
                {job.description}
              </p>
            </Card>
          )}
        </div>
        <aside className="space-y-4">
          <MatchCard job={job} />
          <Card className="anim-rise space-y-2" style={{ "--i": 1 } as CSSProperties}>
            <h2 className="flex items-center gap-2 font-display text-2xl">
              <MessagesSquare className="size-5 text-neutral-400" strokeWidth={1.6} aria-hidden />
              Interview prep
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Likely questions for this role, practice stories from your own resume, and questions to ask them.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/jobs/${job.id}/interview`} transitionTypes={["nav-forward"]} className={`${buttonClass.secondary} h-9`}>
                Open interview prep
              </Link>
              <Link href={`/jobs/${job.id}/mock`} transitionTypes={["nav-forward"]} className={`${buttonClass.ghost} h-9`}>
                Mock interview
              </Link>
            </div>
          </Card>
          <VisaCard job={job} needsSponsorship={needsSponsorship} />
          <WagesCard job={job} />

      {job.apply_options && job.apply_options.length > 0 && (
        <Card className="anim-rise lg:sticky lg:top-24" style={{ "--i": 2 } as CSSProperties}>
          <h2 className="font-display text-2xl">Where to apply</h2>
          <p className="mt-1 text-xs text-neutral-500">
            Every listing found for this job. Some sites list postings from other companies, so check before applying
            anywhere other than the main link.
          </p>
          <ul className="mt-3 divide-y divide-neutral-100 text-sm dark:divide-neutral-800">
            {job.apply_options.map((o) => (
              <li key={o.link} className="flex flex-col gap-1 py-2.5">
                <a href={o.link} target="_blank" rel="noopener noreferrer" className="group flex min-w-0 items-center gap-1 hover:underline">
                  <span className="truncate">{o.publisher || atsLabel(o.ats)}</span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                </a>
                <span className="flex flex-wrap gap-1">
                  {o.link === job.apply_link && <Badge tone="green">Main link</Badge>}
                  <Badge>{atsLabel(o.ats)}</Badge>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
        </aside>
      </div>
    </div>
  );
}

async function ApplyPanel({ job }: { job: Job }) {
  let options;
  try {
    options = await getAutoApplyOptions(job.id);
  } catch (err) {
    return <ErrorBox title="Couldn't load the apply options" message={apiErrorMessage(err)} />;
  }
  const status = options.application?.status;
  const moving = status === "preparing" || status === "approved" || status === "submitting";
  return (
    <>
      <AutoRefresh active={moving} />
      <ApplyOptions job={job} options={options} />
    </>
  );
}

/** Follow-up reminders for an applied job that has no reply yet. */
async function FollowUpCard({ jobId }: { jobId: number }) {
  let state;
  try {
    state = await getFollowUp(jobId);
  } catch (err) {
    return <ErrorBox title="Couldn't load the follow-up" message={apiErrorMessage(err)} />;
  }
  const sent =
    state.follow_ups > 0
      ? `You've followed up ${state.follow_ups === 1 ? "once" : "twice"}${state.followed_up_at ? `, last ${formatPosted(state.followed_up_at)}` : ""}.`
      : "";
  return (
    <Card className="anim-rise space-y-3">
      <h2 className="flex items-center gap-2 font-display text-2xl">
        <Send className="size-5 text-neutral-400" strokeWidth={1.6} aria-hidden />
        Follow up
      </h2>
      {state.due && state.draft ? (
        <>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            No reply yet. Here&apos;s a short note you can send. {sent}
          </p>
          <FollowUpDraftView jobId={jobId} draft={state.draft} />
        </>
      ) : (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {sent}{" "}
          {state.next_due
            ? `We'll have a follow-up draft ready ${formatDay(state.next_due)} if they haven't replied.`
            : state.follow_ups >= state.max
              ? "That's enough follow-ups for this one. Time to focus on other applications."
              : "No follow-up needed for now."}
        </p>
      )}
    </Card>
  );
}
