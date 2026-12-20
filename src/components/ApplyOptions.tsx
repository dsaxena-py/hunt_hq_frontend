"use client";

import { ArrowUpRight, Check, CheckCircle2, Circle, FileText, Loader2, MousePointerClick, Puzzle, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";

import { setJobStatus } from "@/app/actions";
import { autoApplyJob } from "@/app/(app)/extension/actions";
import { atsLabel } from "@/lib/format";
import type { Application, AutoApplyOptions, Job, ResumeChoice } from "@/lib/types";
import { EXTENSION } from "@/lib/features";
import { useExtension } from "@/lib/use-extension";

import { ActionButton } from "./ActionButton";
import { Badge, Card, buttonClass } from "./ui";

function Check_({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      {ok ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={2} aria-hidden />
      ) : (
        <Circle className="mt-0.5 size-4 shrink-0 text-neutral-400" strokeWidth={2} aria-hidden />
      )}
      <span className={ok ? "text-neutral-700 dark:text-neutral-300" : "text-neutral-900 dark:text-neutral-100"}>
        <span className="sr-only">{ok ? "Done: " : "To do: "}</span>
        {children}
      </span>
    </li>
  );
}

/** Where an auto-apply application is, in words. */
function AppStatus({ app }: { app: Application }) {
  switch (app.status) {
    case "preparing":
      return (
        <p className="flex items-center gap-2 text-sm">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Preparing the answers and cover letter…
        </p>
      );
    case "needs_review":
      return (
        <div className="space-y-2 text-sm">
          <p>Some required questions need your answers before it can be sent.</p>
          <Link href={`/apply/${app.id}`} className={buttonClass.primary}>
            Answer them
          </Link>
        </div>
      );
    case "ready":
      return <p className="text-sm">Ready. Choose a resume below to queue it.</p>;
    case "approved":
      return (
        <p className="flex items-center gap-2 text-sm">
          <Badge tone="ink" dot pulse>
            Queued
          </Badge>
          The extension opens the form within a minute while your browser is open.
        </p>
      );
    case "submitting":
      return (
        <p className="flex items-center gap-2 text-sm">
          <Loader2 className="size-4 animate-spin" aria-hidden /> The extension is filling in the form…
        </p>
      );
    case "needs_you":
      return (
        <div className="space-y-2 text-sm">
          <p className="text-amber-800 dark:text-amber-300">
            {app.submit_note || "The form needs you before it can be sent."}
          </p>
          <p className="text-neutral-500">Finish it in the tab the extension opened, or open the form again:</p>
          <a href={app.apply_link} target="_blank" rel="noopener noreferrer" className={buttonClass.secondary}>
            Open the form <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      );
    case "submitted":
      return (
        <p className="flex items-center gap-2 text-sm text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="size-4" aria-hidden />
          Sent
          {app.submitted_at &&
            ` on ${new Date(app.submitted_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
          {app.resume_choice === "tailored" ? " with your tailored resume." : " with your resume."}
        </p>
      );
    case "failed":
      return <p className="text-sm text-red-700 dark:text-red-400">Couldn&apos;t prepare it: {app.error || "unknown error"}.</p>;
  }
}

export function ApplyOptions({ job, options }: { job: Job; options: AutoApplyOptions }) {
  const ext = useExtension();
  const [choosing, setChoosing] = useState(false);
  const [resume, setResume] = useState<ResumeChoice>(options.has_tailored ? "tailored" : "uploaded");
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const { completion, application: app } = options;
  const profileDone = completion.missing.length === 0;
  const installed = ext.state.status === "ready";
  // The server knows a token exists; this browser's extension says whether it holds it.
  const connected = options.extension_connected && (ext.state.status !== "ready" || ext.state.connected);
  const canApply = options.can_apply !== false;
  const canAuto = options.supported && profileDone && connected && canApply;
  const busy = app && ["preparing", "approved", "submitting", "submitted"].includes(app.status);
  const done = job.status === "applied" || app?.status === "submitted";

  function confirm() {
    setMessage(null);
    start(async () => {
      const res = await autoApplyJob(job.id, resume);
      if (!res.ok) {
        setMessage({ text: res.error, error: true });
        return;
      }
      setChoosing(false);
      setMessage(res.message ? { text: res.message, error: false } : null);
      ext.run();
    });
  }

  return (
    <div className={EXTENSION ? "grid gap-4 md:grid-cols-2" : "grid gap-4"}>
      <Card className="anim-rise flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-neutral-100 dark:bg-neutral-800">
            <MousePointerClick className="size-5" strokeWidth={1.7} aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-2xl leading-none">{EXTENSION ? "Manual apply" : "Apply"}</h2>
            <p className="mt-1 text-xs text-neutral-500">Fill in the form yourself on {atsLabel(job.apply_ats) || "the site"}.</p>
          </div>
        </div>
        <ol className="space-y-1.5 text-sm text-neutral-600 dark:text-neutral-400">
          <li>1. Open the posting and apply there.</li>
          <li>2. Come back and mark it applied, so it moves off your list.</li>
        </ol>
        {!EXTENSION && app && !done && <PreparedAnswers app={app} />}
        <div className="mt-auto flex flex-wrap gap-2">
          {job.apply_link && (
            <a href={job.apply_link} target="_blank" rel="noopener noreferrer" className={buttonClass.secondary}>
              Open the posting
              <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden />
            </a>
          )}
          {job.status !== "applied" ? (
            <ActionButton action={setJobStatus.bind(null, job.id, "applied")} variant="ghost" pendingText="Saving…">
              <Check className="size-4" strokeWidth={2} aria-hidden />
              Mark applied
            </ActionButton>
          ) : (
            <Badge tone="ink">Applied</Badge>
          )}
        </div>
      </Card>

      {EXTENSION && (
      <Card className="anim-rise relative flex flex-col gap-4 overflow-hidden">
        <div className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-emerald-200/40 blur-2xl dark:bg-emerald-900/30" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900">
            <Wand2 className="size-5" strokeWidth={1.7} aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-2xl leading-none">Auto apply via extension</h2>
            <p className="mt-1 text-xs text-neutral-500">
              The Hunt HQ extension opens the form, fills it in and sends it, with a few seconds to stop it.
            </p>
          </div>
        </div>

        {app && app.auto_submit ? (
          <div className="relative">
            <AppStatus app={app} />
          </div>
        ) : (
          <ul className="relative space-y-1.5 text-sm">
            {!canApply && (
              <Check_ ok={false}>
                The Free plan doesn&apos;t include auto apply.{" "}
                <Link href="/billing" className="font-medium underline underline-offset-2">
                  See plans
                </Link>
              </Check_>
            )}
            <Check_ ok={options.supported}>
              {options.supported ? (
                `${atsLabel(options.ats)} form, which the extension can fill in`
              ) : (
                <>Works on Greenhouse, Lever and Ashby forms. This job is on {atsLabel(job.apply_ats) || "another site"}.</>
              )}
            </Check_>
            <Check_ ok={profileDone}>
              {profileDone ? (
                "Profile 100% complete"
              ) : (
                <>
                  Profile {completion.percent}% complete.{" "}
                  <Link href="/profile" className="font-medium underline underline-offset-2">
                    Fill in {completion.missing.length} more
                  </Link>
                </>
              )}
            </Check_>
            <Check_ ok={connected}>
              {connected ? (
                "Extension connected"
              ) : (
                <>
                  {installed ? "Extension installed but not connected. " : "Extension not connected. "}
                  <Link href="/extension" className="font-medium underline underline-offset-2">
                    {installed ? "Connect it" : "Set it up"}
                  </Link>
                </>
              )}
            </Check_>
          </ul>
        )}

        {!done && !busy && app?.status !== "needs_review" && (
          <div className="relative mt-auto space-y-3">
            {choosing ? (
              <fieldset className="anim-rise space-y-2 rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
                <legend className="px-1 text-xs font-medium text-neutral-600 dark:text-neutral-400">Which resume should it send?</legend>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                  <input
                    type="radio"
                    name="resume"
                    value="uploaded"
                    checked={resume === "uploaded"}
                    onChange={() => setResume("uploaded")}
                    className="mt-1 accent-neutral-900"
                  />
                  <span className="text-sm">
                    <span className="flex items-center gap-1.5 font-medium">
                      <FileText className="size-3.5" aria-hidden /> The resume you uploaded
                    </span>
                    <span className="text-xs text-neutral-500">{options.resume_file_name || "Your resume"}</span>
                  </span>
                </label>
                <label
                  className={`flex items-start gap-3 rounded-xl p-2 ${options.has_tailored ? "cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800/50" : "opacity-60"}`}
                >
                  <input
                    type="radio"
                    name="resume"
                    value="tailored"
                    disabled={!options.has_tailored}
                    checked={resume === "tailored"}
                    onChange={() => setResume("tailored")}
                    className="mt-1 accent-neutral-900"
                  />
                  <span className="text-sm">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Sparkles className="size-3.5" aria-hidden /> The resume you tailored for this job
                    </span>
                    <span className="text-xs text-neutral-500">
                      {options.has_tailored
                        ? "With the skills and edits you picked above."
                        : "Not made yet: pick skills in the resume check above and finalize it."}
                    </span>
                  </span>
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={confirm} disabled={pending} className={buttonClass.primary}>
                    {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                    {pending ? "Queuing…" : "Auto apply now"}
                  </button>
                  <button type="button" onClick={() => setChoosing(false)} disabled={pending} className={buttonClass.ghost}>
                    Cancel
                  </button>
                </div>
              </fieldset>
            ) : (
              <button
                type="button"
                disabled={!canAuto}
                onClick={() => setChoosing(true)}
                className={buttonClass.primary}
                title={canAuto ? undefined : "Finish the checklist first"}
              >
                {canAuto ? <Wand2 className="size-4" aria-hidden /> : <Puzzle className="size-4" aria-hidden />}
                {app?.status === "needs_you" || app?.status === "failed" ? "Try auto apply again" : "Auto apply"}
              </button>
            )}
          </div>
        )}
        {message && (
          <p role={message.error ? "alert" : "status"} className={`relative text-xs ${message.error ? "text-red-600 dark:text-red-400" : "text-neutral-500"}`}>
            {message.text}
          </p>
        )}
      </Card>
      )}
    </div>
  );
}

/** Without the extension: point at the answers and cover letter prepared for this job, to copy into the form. */
function PreparedAnswers({ app }: { app: Application }) {
  if (app.status === "failed") return null;
  if (app.status === "preparing")
    return (
      <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
        <Loader2 className="size-4 animate-spin" aria-hidden /> Preparing answers and a cover letter for this form…
      </p>
    );
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-emerald-50/70 p-3 text-sm dark:bg-emerald-950/30">
      <Wand2 className="size-4 text-emerald-700 dark:text-emerald-300" strokeWidth={1.8} aria-hidden />
      <span className="text-neutral-700 dark:text-neutral-300">
        {app.status === "needs_review" ? "Answers are drafted; a few questions need you." : "Answers and a cover letter are ready to copy into the form."}
      </span>
      <Link href={`/apply/${app.id}`} className="font-medium underline underline-offset-2">
        See prepared answers
      </Link>
    </div>
  );
}
