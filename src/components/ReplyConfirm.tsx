"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { answerReplyCheck } from "@/app/feature-actions";
import type { ReplyAnswer, ReplyInfo } from "@/lib/types";

import { buttonClass } from "./ui";

const choices: { value: ReplyAnswer; label: string; done: string }[] = [
  { value: "replied", label: "They replied", done: "Marked as replied." },
  { value: "interview", label: "I have an interview", done: "Marked as an interview. Good luck!" },
  { value: "offer", label: "I got an offer", done: "Marked as an offer. Congratulations!" },
  { value: "rejected", label: "They said no", done: "Marked as rejected. It still counts in your report." },
  {
    value: "no_reply",
    label: "No reply yet",
    done: "Noted. We'll have a follow-up draft ready on your pipeline when it's time.",
  },
];

/** Confirms an answer from the "did they reply?" email. */
export function ReplyConfirm({
  link,
  info,
  picked,
}: {
  link: { u: string; j: string; t: string };
  info: ReplyInfo;
  picked: ReplyAnswer | null;
}) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const first = choices.find((c) => c.value === picked);
  const others = choices.filter((c) => c.value !== picked);

  const save = (c: (typeof choices)[number]) =>
    start(async () => {
      setError(null);
      const res = await answerReplyCheck(link, c.value);
      if (res.ok) setDone(c.done);
      else setError(res.error);
    });

  if (done) {
    return (
      <div className="space-y-5">
        <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          Thanks. {done}
        </p>
        <Link href="/pipeline" className={`${buttonClass.secondary} h-11 w-full`}>
          Open your pipeline
        </Link>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-neutral-200 bg-white/70 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/60">
        <p className="font-medium text-neutral-900 dark:text-neutral-100">{info.title}</p>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{info.company}</p>
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          {error}
        </p>
      )}
      {first && (
        <button type="button" disabled={pending} onClick={() => save(first)} className={`${buttonClass.primary} h-11 w-full`}>
          {pending ? "Saving…" : `Confirm: ${first.label}`}
        </button>
      )}
      <div className="space-y-2">
        {first && <p className="text-xs text-neutral-500">Or pick another answer:</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          {others.map((c) => (
            <button key={c.value} type="button" disabled={pending} onClick={() => save(c)} className={`${buttonClass.secondary} h-10`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
