import { BookMarked, ChevronRight, FileText, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";

import { prepareApplications } from "@/app/(app)/apply/actions";
import { ActionButton } from "@/components/ActionButton";
import { ApproveAll } from "@/components/ApproveAll";
import { AutoRefresh } from "@/components/AutoRefresh";
import { CountUp } from "@/components/CountUp";
import { DoneIllustration, PlaneIllustration, PreparingIllustration } from "@/components/illustrations";
import {
  Badge,
  buttonClass,
  Card,
  EmptyState,
  ErrorBox,
  Monogram,
  PageHero,
  PageTransition,
  Reveal,
  SectionTitle,
  SkeletonList,
} from "@/components/ui";
import { apiErrorMessage, getExtensionStatus, getProfile, listApplications } from "@/lib/api";
import { atsLabel } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/lib/types";
import { AUTO_LABEL, EXTENSION } from "@/lib/features";

export const metadata = { title: "Apply · Hunt HQ" };

export default function ApplyPage() {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero
          eyebrow="Apply to all"
          title={
            <>
              Ready when you are,{" "}
              <em className="text-neutral-500">{EXTENSION ? "one tap away." : "answers drafted."}</em>
            </>
          }
          illustration={<PlaneIllustration />}
          actions={
            <Link href="/answers" transitionTypes={["nav-forward"]} className={buttonClass.secondary}>
              <BookMarked className="size-4" strokeWidth={1.8} aria-hidden />
              Answer bank
            </Link>
          }
        >
          <p>
            Greenhouse, Lever and Ashby applications, filled in from your profile and resume, with a cover letter
            drafted by Claude.{" "}
            {EXTENSION
              ? "Review what needs you, then the browser extension sends the rest."
              : "Review them, then open each form and copy the answers in."}
          </p>
        </PageHero>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Applications />
        </Reveal>
      </div>
    </PageTransition>
  );
}

const sections: { status: ApplicationStatus; title: string; hint?: string }[] = [
  {
    status: "needs_you",
    title: "Needs you",
    hint: "The extension stopped on these. Finish them in the tab it opened, or open the job to try again.",
  },
  { status: "needs_review", title: "Needs your answers", hint: "Some required questions need you." },
  { status: "ready", title: EXTENSION ? "Ready to approve" : "Ready to use" },
  { status: "preparing", title: "Preparing" },
  { status: "submitting", title: "Sending now", hint: "The extension is filling these in." },
  EXTENSION
    ? {
        status: "approved",
        title: "Queued for the extension",
        hint: "The extension opens them one at a time while your browser is open.",
      }
    : { status: "approved", title: "Approved earlier", hint: "Auto apply is off for now, so these won't be sent. Open each and apply on the site." },
  { status: "failed", title: "Couldn't prepare" },
  { status: "submitted", title: "Submitted" },
];

async function Applications() {
  let data, profile, extension;
  try {
    [data, profile, extension] = await Promise.all([
      listApplications(),
      getProfile(),
      EXTENSION ? getExtensionStatus() : Promise.resolve({ connected: false, last_used_at: null }),
    ]);
  } catch (err) {
    return <ErrorBox title="Couldn't load applications" message={apiErrorMessage(err)} />;
  }
  const { applications, counts, preparing, can_prepare, ai_enabled } = data;
  const ready = counts.ready ?? 0;
  const byStatus = (s: ApplicationStatus) => applications.filter((a) => a.status === s);

  const busy = preparing || (counts.preparing ?? 0) > 0;
  const sending = (counts.approved ?? 0) + (counts.submitting ?? 0) > 0;
  return (
    <div className="space-y-8">
      <AutoRefresh active={busy || sending} intervalMs={busy ? 3000 : 8000} />

      <div className="relative overflow-hidden rounded-3xl bg-neutral-900 p-6 text-neutral-50 shadow-[0_20px_50px_-24px_rgb(31_28_25/0.6)] sm:p-7 dark:bg-neutral-100 dark:text-neutral-900">
        <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-amber-300/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 size-56 rounded-full bg-emerald-300/15 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="font-display text-6xl leading-none tabular-nums">
              <CountUp value={ready} />
            </div>
            <div className="text-sm">
              <p className="text-base font-medium">{ready === 1 ? "application ready" : "applications ready"}</p>
              <p className="mt-0.5 flex items-center gap-2 text-neutral-400 dark:text-neutral-500">
                {busy ? (
                  <>
                    <PreparingIllustration className="h-6 w-14 [--ill-ink:currentColor] [--ill-paper:var(--color-amber-200)]" />
                    Preparing applications…
                  </>
                ) : can_prepare > 0 ? (
                  `${can_prepare} more Greenhouse, Lever or Ashby job${can_prepare === 1 ? "" : "s"} waiting to be prepared.`
                ) : (
                  "New Greenhouse, Lever and Ashby jobs are prepared after each check for new jobs."
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-start gap-2">
            {can_prepare > 0 && !busy && profile.trial?.active !== false && (
              <ActionButton action={prepareApplications.bind(null, undefined)} pendingText="Starting…" variant="secondary">
                <Wand2 className="size-4" strokeWidth={1.8} aria-hidden />
                Prepare {can_prepare}
              </ActionButton>
            )}
            {EXTENSION && ready > 0 && (
              <ApproveAll
                ready={ready}
                profilePercent={profile.completion.percent}
                profileDone={profile.completion.missing.length === 0}
                extensionConnected={extension.connected}
                canApply={(profile.plan?.limits.applications ?? 1) > 0}
              />
            )}
          </div>
        </div>
      </div>

      {!ai_enabled && (
        <p className="anim-rise flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
          <Sparkles className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
          Claude isn&apos;t set up on the backend (ANTHROPIC_API_KEY), so there are no cover letters and custom questions
          are left for you.
        </p>
      )}

      {applications.length === 0 ? (
        <EmptyState title="No applications yet">
          Jobs marked <Badge tone="green">{AUTO_LABEL}</Badge> on the{" "}
          <Link href="/" transitionTypes={["nav-tab"]} className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 dark:text-neutral-100">
            Jobs
          </Link>{" "}
          page are prepared here.
        </EmptyState>
      ) : (
        <>
          {ready === 0 && !busy && (counts.needs_review ?? 0) === 0 && (
            <div className="anim-rise flex flex-col items-center gap-1 text-center">
              <DoneIllustration className="w-40" />
              <p className="font-display text-2xl">All caught up</p>
              <p className="text-sm text-neutral-500">Nothing is waiting on you right now.</p>
            </div>
          )}
          {sections.map(({ status, title, hint }) => {
          const list = byStatus(status);
          if (list.length === 0) return null;
          return (
            <section key={status} className="space-y-3">
              <SectionTitle count={list.length} hint={hint}>
                {title}
              </SectionTitle>
              <ul className="space-y-2.5">
                {list.map((a, n) => (
                  <ApplicationRow key={a.id} app={a} index={n} />
                ))}
              </ul>
            </section>
          );
          })}
        </>
      )}
    </div>
  );
}

const statusTone: Record<ApplicationStatus, { tone: "neutral" | "green" | "blue" | "amber" | "ink"; label: string }> = {
  preparing: { tone: "neutral", label: "Preparing" },
  needs_review: { tone: "amber", label: "Needs you" },
  ready: { tone: "green", label: "Ready" },
  approved: { tone: "ink", label: EXTENSION ? "Queued for extension" : "Approved earlier" },
  submitting: { tone: "blue", label: "Sending…" },
  submitted: { tone: "ink", label: "Submitted" },
  needs_you: { tone: "amber", label: "Finish on site" },
  failed: { tone: "amber", label: "Couldn’t prepare" },
};

function ApplicationRow({ app, index }: { app: Application; index: number }) {
  const open = (app.answers ?? []).filter((q) => q.needs_review).length;
  const total = (app.answers ?? []).filter((q) => q.type !== "file").length;
  const done = (app.answers ?? []).filter((q) => q.type !== "file" && q.value).length;
  const clickable = app.status !== "preparing";
  const st = statusTone[app.status];
  const body = (
    <Card interactive={clickable} className="group">
      <div className="flex items-center gap-4">
        <Monogram name={app.job?.company ?? "?"} logo={app.job?.company_logo} />
        <div className="min-w-0 flex-1">
          <ViewTransition name={`app-title-${app.id}`} share="morph" default="none">
            <p className="truncate font-semibold text-neutral-900 dark:text-neutral-50">{app.job?.title ?? `Job ${app.job_id}`}</p>
          </ViewTransition>
          <p className="truncate text-sm text-neutral-500">
            {app.job?.company}
            {app.job?.location ? ` · ${app.job.location}` : ""}
          </p>
          {total > 0 && app.status !== "failed" && (
            <div className="mt-2.5 flex items-center gap-2">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-[width] duration-700"
                  style={{ width: `${Math.round((done / total) * 100)}%` }}
                />
              </div>
              <span className="text-xs text-neutral-500 tabular-nums">
                {done}/{total} answered
              </span>
            </div>
          )}
          {app.status === "failed" && app.error && (
            <p className="mt-1.5 text-sm text-red-700 dark:text-red-300">{app.error}</p>
          )}
        </div>
        <div className="hidden flex-col items-end gap-1.5 sm:flex">
          <Badge tone={st.tone} dot pulse={app.status === "preparing"}>
            {open > 0 && app.status === "needs_review" ? `${open} to answer` : st.label}
          </Badge>
          <div className="flex gap-1.5">
            <Badge>{atsLabel(app.ats)}</Badge>
            {app.cover_letter && (
              <Badge tone="blue" icon={<FileText className="size-3" strokeWidth={2} aria-hidden />}>
                Letter
              </Badge>
            )}
          </div>
        </div>
        {clickable && (
          <ChevronRight
            className="size-5 shrink-0 text-neutral-300 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-neutral-500"
            strokeWidth={1.8}
            aria-hidden
          />
        )}
      </div>
    </Card>
  );
  return (
    <li className="anim-rise" style={{ "--i": Math.min(index, 8) } as CSSProperties}>
      {clickable ? (
        <Link href={`/apply/${app.id}`} transitionTypes={["nav-forward"]} className="block rounded-2xl">
          {body}
        </Link>
      ) : (
        body
      )}
    </li>
  );
}
