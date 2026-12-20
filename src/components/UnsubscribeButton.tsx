"use client";

import Link from "next/link";
import { useActionState } from "react";

import { unsubscribe } from "@/app/feature-actions";
import type { EmailList } from "@/lib/types";

import { buttonClass } from "./ui";

export function UnsubscribeButton({ token, list = "digest" }: { token: string; list?: EmailList }) {
  const [state, action, pending] = useActionState(() => unsubscribe(token, list), null);
  const college = list === "deadlines";
  if (state?.ok) {
    return (
      <div className="space-y-5">
        <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          Done. {state.message} You can turn {college ? "them" : "it"} back on from {college ? "your profile" : "the Searches page"}.
        </p>
        <Link href={college ? "/profile#emails" : "/sources#board"} className={`${buttonClass.secondary} h-11 w-full`}>
          Open your settings
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        This turns off{" "}
        {list === "checkin"
          ? "the emails asking whether employers replied"
          : college
            ? "the emails reminding you of application deadlines"
            : "the daily email of new matches"}{" "}
        for your account. Account emails, like password resets, still arrive.
      </p>
      {state && !state.ok && (
        <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending || !token} className={`${buttonClass.primary} h-11 w-full`}>
        {pending ? "Unsubscribing…" : "Unsubscribe"}
      </button>
    </form>
  );
}
