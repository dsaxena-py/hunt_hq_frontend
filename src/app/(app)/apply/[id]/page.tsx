import { ArrowUpRight, Briefcase, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";

import { discardApplication, prepareApplications } from "@/app/(app)/apply/actions";
import { ActionButton } from "@/components/ActionButton";
import { ApplicationForm } from "@/components/ApplicationForm";
import { PreparingIllustration } from "@/components/illustrations";
import {
  BackLink,
  Badge,
  ErrorBox,
  Monogram,
  PageTransition,
  Reveal,
  SkeletonList,
  buttonClass,
} from "@/components/ui";
import { ApiError, apiErrorMessage, getApplication } from "@/lib/api";
import { atsLabel, formatDateTime } from "@/lib/format";
import { EXTENSION } from "@/lib/features";

const statusLabel: Record<string, { text: string; tone: "neutral" | "green" | "blue" | "amber" | "ink" }> = {
  preparing: { text: "Preparing", tone: "neutral" },
  needs_review: { text: "Needs your answers", tone: "amber" },
  ready: { text: EXTENSION ? "Ready to approve" : "Ready to use", tone: "green" },
  approved: { text: EXTENSION ? "Queued for the extension" : "Approved earlier", tone: "ink" },
  submitting: { text: "Sending…", tone: "blue" },
  submitted: { text: "Submitted", tone: "ink" },
  needs_you: { text: "Needs you", tone: "amber" },
  failed: { text: "Couldn't prepare", tone: "amber" },
};

export default function ApplicationPage({ params }: PageProps<"/apply/[id]">) {
  return (
    <PageTransition>
      <div className="space-y-5">
        <BackLink href="/apply">All applications</BackLink>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <ApplicationDetails params={params} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function ApplicationDetails({ params }: { params: PageProps<"/apply/[id]">["params"] }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) {
    return <ErrorBox title="Application not found" message={`"${id}" is not an application id.`} />;
  }
  let app;
  try {
    app = await getApplication(num);
  } catch (err) {
    const notFound = err instanceof ApiError && err.status === 404;
    return (
      <ErrorBox title={notFound ? "Application not found" : "Couldn't load it"} message={apiErrorMessage(err)} />
    );
  }
  const status = statusLabel[app.status] ?? { text: app.status, tone: "neutral" as const };

  return (
    <div className="space-y-6">
      <section className="anim-rise relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-emerald-50/60 p-6 sm:p-8 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-emerald-950/20">
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 gap-4">
            <Monogram name={app.job?.company ?? "?"} logo={app.job?.company_logo} size="lg" />
            <div className="min-w-0">
              <ViewTransition name={`app-title-${app.id}`} share="morph" default="none">
                <h1 className="text-3xl leading-tight text-neutral-900 sm:text-4xl dark:text-neutral-50">{app.job?.title}</h1>
              </ViewTransition>
              <p className="mt-1 text-neutral-600 dark:text-neutral-400">
                {app.job?.company}
                {app.job?.location ? ` · ${app.job.location}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge tone={status.tone} dot pulse={app.status === "preparing"}>
                  {status.text}
                </Badge>
                <Badge>{atsLabel(app.ats)}</Badge>
                {app.approved_at && (
                  <span className="text-xs text-neutral-500">Approved {formatDateTime(app.approved_at)}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-start gap-1.5">
            <a href={app.apply_link} target="_blank" rel="noopener noreferrer" className={buttonClass.secondary}>
              Open on site
              <ArrowUpRight className="size-4" strokeWidth={1.8} aria-hidden />
            </a>
            <Link href={`/jobs/${app.job_id}`} transitionTypes={["nav-forward"]} className={buttonClass.ghost}>
              <Briefcase className="size-4" strokeWidth={1.8} aria-hidden />
              Job
            </Link>
            {app.status !== "submitted" && (
              <ActionButton
                action={discardApplication.bind(null, app.id)}
                variant="danger"
                confirm="Discard this application? You can prepare it again later."
              >
                <Trash2 className="size-4" strokeWidth={1.8} aria-hidden />
                Discard
              </ActionButton>
            )}
          </div>
        </div>
      </section>

      {app.status === "failed" ? (
        <div className="space-y-3">
          <ErrorBox title="Couldn't prepare this application" message={app.error || "Unknown error"} />
          <ActionButton action={prepareApplications.bind(null, [app.job_id])} variant="primary" pendingText="Starting…">
            <RotateCcw className="size-4" strokeWidth={1.8} aria-hidden />
            Try again
          </ActionButton>
        </div>
      ) : app.status === "preparing" ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <PreparingIllustration className="w-40" />
          <p className="font-display text-2xl">Still preparing</p>
          <p className="text-sm text-neutral-500">Reading the form and drafting answers. Check back in a minute.</p>
        </div>
      ) : (
        <ApplicationForm app={app} />
      )}
    </div>
  );
}
