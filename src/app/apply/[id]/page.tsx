import Link from "next/link";
import { Suspense } from "react";

import { discardApplication, prepareApplications } from "@/app/apply/actions";
import { ActionButton } from "@/components/ActionButton";
import { ApplicationForm } from "@/components/ApplicationForm";
import { Badge, ErrorBox, SkeletonList } from "@/components/ui";
import { ApiError, apiErrorMessage, getApplication } from "@/lib/api";
import { atsLabel, formatDateTime } from "@/lib/format";

const statusLabel: Record<string, { text: string; tone: "neutral" | "green" | "blue" | "amber" }> = {
  preparing: { text: "Preparing", tone: "neutral" },
  needs_review: { text: "Needs your answers", tone: "amber" },
  ready: { text: "Ready to approve", tone: "green" },
  approved: { text: "Approved", tone: "green" },
  submitted: { text: "Submitted", tone: "green" },
  needs_you: { text: "Needs you", tone: "amber" },
  failed: { text: "Couldn't prepare", tone: "amber" },
};

export default function ApplicationPage({ params }: PageProps<"/apply/[id]">) {
  return (
    <div className="space-y-4">
      <Link href="/apply" className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
        ← All applications
      </Link>
      <Suspense fallback={<SkeletonList rows={3} />}>
        <ApplicationDetails params={params} />
      </Suspense>
    </div>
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{app.job?.title}</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            {app.job?.company}
            {app.job?.location ? ` · ${app.job.location}` : ""}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone={status.tone}>{status.text}</Badge>
            <Badge>{atsLabel(app.ats)}</Badge>
            {app.approved_at && (
              <span className="text-xs text-neutral-500">Approved {formatDateTime(app.approved_at)}</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <a
            href={app.apply_link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center rounded-lg border border-neutral-300 px-3 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            Open application ↗
          </a>
          <Link
            href={`/jobs/${app.job_id}`}
            className="inline-flex h-9 items-center rounded-lg px-3 text-sm text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Job details
          </Link>
          {app.status !== "submitted" && (
            <ActionButton
              action={discardApplication.bind(null, app.id)}
              variant="danger"
              confirm="Discard this application? You can prepare it again later."
            >
              Discard
            </ActionButton>
          )}
        </div>
      </div>

      {app.status === "failed" ? (
        <div className="space-y-3">
          <ErrorBox title="Couldn't prepare this application" message={app.error || "Unknown error"} />
          <ActionButton action={prepareApplications.bind(null, [app.job_id])} variant="primary" pendingText="Starting…">
            Try again
          </ActionButton>
        </div>
      ) : app.status === "preparing" ? (
        <p className="text-sm text-neutral-500">Still preparing. Check back in a minute.</p>
      ) : (
        <ApplicationForm app={app} />
      )}
    </div>
  );
}
