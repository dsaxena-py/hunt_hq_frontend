import Link from "next/link";
import { Suspense } from "react";

import { approveAllReady, prepareApplications } from "@/app/apply/actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { Badge, Card, ErrorBox, SkeletonList } from "@/components/ui";
import { apiErrorMessage, listApplications } from "@/lib/api";
import { atsLabel } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/lib/types";

export const metadata = { title: "Apply · Hunt HQ" };

export default function ApplyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Apply</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Applications for Greenhouse, Lever and Ashby jobs, filled in from your profile and resume. Review what needs
          you, then approve the rest in one tap.
        </p>
      </div>
      <Suspense fallback={<SkeletonList rows={3} />}>
        <Applications />
      </Suspense>
    </div>
  );
}

const sections: { status: ApplicationStatus; title: string; hint?: string }[] = [
  { status: "needs_you", title: "Needs you", hint: "Couldn't be sent automatically. Finish these on the site." },
  { status: "needs_review", title: "Needs your answers", hint: "Some required questions need you." },
  { status: "ready", title: "Ready to approve" },
  { status: "preparing", title: "Preparing" },
  {
    status: "approved",
    title: "Approved",
    hint: "Automatic sending is the next piece being built. Until then, open each one and apply on the site.",
  },
  { status: "failed", title: "Couldn't prepare" },
  { status: "submitted", title: "Submitted" },
];

async function Applications() {
  let data;
  try {
    data = await listApplications();
  } catch (err) {
    return <ErrorBox title="Couldn't load applications" message={apiErrorMessage(err)} />;
  }
  const { applications, counts, preparing, can_prepare, ai_enabled } = data;
  const ready = counts.ready ?? 0;
  const byStatus = (s: ApplicationStatus) => applications.filter((a) => a.status === s);

  return (
    <div className="space-y-6">
      <AutoRefresh active={preparing || (counts.preparing ?? 0) > 0} />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm">
          <p className="text-base font-semibold">
            {ready === 0 ? "Nothing ready to approve" : `${ready} ready to approve`}
          </p>
          <p className="text-neutral-500">
            {preparing
              ? "Preparing applications…"
              : can_prepare > 0
                ? `${can_prepare} auto-apply job${can_prepare === 1 ? "" : "s"} not prepared yet.`
                : "New auto-apply jobs are prepared after each morning's fetch."}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          {can_prepare > 0 && !preparing && (
            <ActionButton action={prepareApplications.bind(null, undefined)} pendingText="Starting…">
              Prepare {can_prepare}
            </ActionButton>
          )}
          {ready > 0 && (
            <ActionButton
              action={approveAllReady}
              variant="primary"
              pendingText="Approving…"
              confirm={`Approve ${ready} application${ready === 1 ? "" : "s"}? Check any you haven't read first.`}
            >
              Approve all {ready}
            </ActionButton>
          )}
        </div>
      </Card>

      {!ai_enabled && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          Claude isn&apos;t set up on the backend (ANTHROPIC_API_KEY), so there are no cover letters and custom
          questions are left for you.
        </p>
      )}

      {applications.length === 0 ? (
        <Card className="text-sm text-neutral-500">
          No applications yet. Jobs marked <Badge tone="green">Auto</Badge> on the{" "}
          <Link href="/" className="underline">
            Jobs
          </Link>{" "}
          page can be prepared here.
        </Card>
      ) : (
        sections.map(({ status, title, hint }) => {
          const list = byStatus(status);
          if (list.length === 0) return null;
          return (
            <section key={status} className="space-y-2">
              <h2 className="text-lg font-semibold">
                {title} <span className="text-neutral-400">{list.length}</span>
              </h2>
              {hint && <p className="text-sm text-neutral-500">{hint}</p>}
              <ul className="space-y-2">
                {list.map((a) => (
                  <ApplicationRow key={a.id} app={a} />
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}

function ApplicationRow({ app }: { app: Application }) {
  const open = (app.answers ?? []).filter((q) => q.needs_review).length;
  const clickable = app.status !== "preparing";
  const body = (
    <Card className={clickable ? "transition-colors hover:border-neutral-400 dark:hover:border-neutral-600" : ""}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{app.job?.title ?? `Job ${app.job_id}`}</p>
          <p className="truncate text-sm text-neutral-500">
            {app.job?.company}
            {app.job?.location ? ` · ${app.job.location}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{atsLabel(app.ats)}</Badge>
          {open > 0 && app.status === "needs_review" && (
            <Badge tone="amber">
              {open} to answer
            </Badge>
          )}
          {app.cover_letter && <Badge tone="blue">Cover letter</Badge>}
        </div>
      </div>
      {app.status === "failed" && app.error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">{app.error}</p>
      )}
    </Card>
  );
  return (
    <li>
      {clickable ? (
        <Link href={`/apply/${app.id}`} className="block">
          {body}
        </Link>
      ) : (
        body
      )}
    </li>
  );
}
