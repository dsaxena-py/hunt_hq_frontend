"use client";

import { Check, Copy, Mail, Send } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";

import { markFollowedUp } from "@/app/feature-actions";
import type { ActionResult, FollowUpDraft, FollowUpDue } from "@/lib/types";

import { Monogram, buttonClass } from "./ui";

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // Clipboard blocked: the text is on screen to select by hand.
        }
      }}
      className={buttonClass.secondary}
    >
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      {copied ? "Copied" : label}
    </button>
  );
}

/**
 * A follow-up draft the user sends themselves: an email and a short
 * LinkedIn note, from templates. Hunt HQ never sends it.
 */
export function FollowUpDraftView({ jobId, draft }: { jobId: number; draft: FollowUpDraft }) {
  const [tab, setTab] = useState<"email" | "note">("email");
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const email = `Subject: ${draft.subject}\n\n${draft.body}`;
  const mailto = `mailto:?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;

  if (result?.ok) {
    return (
      <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
        {result.message}
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="Follow-up format" className="inline-flex rounded-full bg-neutral-100 p-1 dark:bg-neutral-800">
        {(
          [
            ["email", "Email"],
            ["note", "LinkedIn note"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              tab === id
                ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-950 dark:text-neutral-100"
                : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "email" ? (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 text-sm dark:border-neutral-800 dark:bg-neutral-950/40">
          <p className="font-medium text-neutral-900 dark:text-neutral-100">{draft.subject}</p>
          <p className="mt-2 whitespace-pre-line text-neutral-700 dark:text-neutral-300">{draft.body}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 text-sm dark:border-neutral-800 dark:bg-neutral-950/40">
          <p className="whitespace-pre-line text-neutral-700 dark:text-neutral-300">{draft.note}</p>
          <p className="mt-2 text-xs text-neutral-500 tabular-nums">{draft.note.length} of 300 characters</p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {tab === "email" ? (
          <>
            <CopyButton text={email} label="Copy email" />
            <a href={mailto} className={buttonClass.secondary}>
              <Mail className="size-4" aria-hidden />
              Open in email app
            </a>
          </>
        ) : (
          <CopyButton text={draft.note} label="Copy note" />
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => setResult(await markFollowedUp(jobId)))}
          className={buttonClass.primary}
        >
          <Send className="size-4" aria-hidden />
          {pending ? "Saving…" : "I sent it"}
        </button>
        {result && !result.ok && (
          <span role="alert" className="text-sm text-red-600 dark:text-red-400">
            {result.error}
          </span>
        )}
      </div>
      <p className="text-xs text-neutral-500">
        Check it before you send it, and add the recruiter&apos;s address. Hunt HQ never sends follow-ups for you.
      </p>
    </div>
  );
}

/** The pipeline's list of follow-ups that are due. */
export function FollowUpsDue({ items }: { items: FollowUpDue[] }) {
  const [open, setOpen] = useState<number | null>(items[0]?.job.id ?? null);
  return (
    <ul className="space-y-2">
      {items.map(({ job, draft }) => (
        <li
          key={job.id}
          className="rounded-2xl border border-neutral-200/80 bg-white/80 p-4 dark:border-neutral-800 dark:bg-neutral-900/70"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Monogram name={job.company} logo={job.company_logo} size="sm" />
            <div className="min-w-0 flex-1">
              <Link href={`/jobs/${job.id}`} transitionTypes={["nav-forward"]} className="font-medium hover:underline">
                {job.title}
              </Link>
              <p className="text-xs text-neutral-500">
                {job.company}
                {job.follow_ups > 0 ? ` · followed up ${job.follow_ups === 1 ? "once" : "twice"}` : ""}
              </p>
            </div>
            <button
              type="button"
              aria-expanded={open === job.id}
              onClick={() => setOpen(open === job.id ? null : job.id)}
              className={buttonClass.ghost}
            >
              {open === job.id ? "Hide draft" : "Show draft"}
            </button>
          </div>
          {open === job.id && (
            <div className="mt-3">
              <FollowUpDraftView jobId={job.id} draft={draft} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
