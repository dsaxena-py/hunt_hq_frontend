"use client";

import { Loader2, Send } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";

import { approveAllReady } from "@/app/(app)/apply/actions";
import type { ResumeChoice } from "@/lib/types";
import { useExtension } from "@/lib/use-extension";

import { buttonClass } from "./ui";

/** Queues every ready application for the extension, with a resume choice. */
export function ApproveAll({
  ready,
  profilePercent,
  profileDone,
  extensionConnected,
  canApply = true,
}: {
  ready: number;
  profilePercent: number;
  profileDone: boolean;
  extensionConnected: boolean;
  /** False on plans without applications (Free). */
  canApply?: boolean;
}) {
  const ext = useExtension();
  const [resume, setResume] = useState<ResumeChoice>("tailored");
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  if (!canApply) {
    return (
      <p className="max-w-xs text-sm text-neutral-300 dark:text-neutral-600">
        The Free plan doesn&apos;t include sending applications.{" "}
        <Link href="/billing" className="font-medium underline underline-offset-2">
          See plans
        </Link>
      </p>
    );
  }

  if (!profileDone || !extensionConnected) {
    return (
      <div className="max-w-xs space-y-2 text-sm text-neutral-300 dark:text-neutral-600">
        <p>Auto apply turns on once:</p>
        <ul className="space-y-1">
          {!profileDone && (
            <li>
              ·{" "}
              <Link href="/profile" className="font-medium text-neutral-50 underline underline-offset-2 dark:text-neutral-900">
                your profile is complete
              </Link>{" "}
              ({profilePercent}%)
            </li>
          )}
          {!extensionConnected && (
            <li>
              ·{" "}
              <Link href="/extension" className="font-medium text-neutral-50 underline underline-offset-2 dark:text-neutral-900">
                the browser extension is connected
              </Link>
            </li>
          )}
        </ul>
      </div>
    );
  }

  function approve() {
    if (!window.confirm(`Send ${ready} application${ready === 1 ? "" : "s"} with the extension? Check any you haven't read first.`)) return;
    setMessage(null);
    start(async () => {
      const res = await approveAllReady(resume);
      if (!res.ok) setMessage({ text: res.error, error: true });
      else {
        setMessage(res.message ? { text: res.message, error: false } : null);
        ext.run();
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <label className="flex items-center gap-2 text-xs text-neutral-300 dark:text-neutral-600">
        Resume
        <select
          value={resume}
          onChange={(e) => setResume(e.target.value as ResumeChoice)}
          className="h-8 rounded-full border border-white/20 bg-white/10 px-3 text-xs text-neutral-50 dark:border-neutral-900/20 dark:bg-neutral-900/10 dark:text-neutral-900"
        >
          <option value="tailored">Tailored one where I made it, else uploaded</option>
          <option value="uploaded">The one I uploaded, for all</option>
        </select>
      </label>
      <button type="button" onClick={approve} disabled={pending} className={buttonClass.secondary}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" strokeWidth={1.8} aria-hidden />}
        {pending ? "Queuing…" : `Auto apply all ${ready}`}
      </button>
      {message && (
        <span role={message.error ? "alert" : "status"} className={`text-xs ${message.error ? "text-red-300" : "text-neutral-400"}`}>
          {message.text}
        </span>
      )}
    </div>
  );
}
