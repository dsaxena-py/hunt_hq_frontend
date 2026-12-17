"use client";

import { useOptimistic, useState, useTransition } from "react";

import { setJobOutcome } from "@/app/feature-actions";
import type { Outcome } from "@/lib/types";

import { outcomeOptions as options } from "@/lib/format";

/** Records what happened after applying. */
export function OutcomePicker({ jobId, outcome, size = "md" }: { jobId: number; outcome: Outcome; size?: "sm" | "md" }) {
  const [shown, setShown] = useOptimistic(outcome);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-1">
      <div
        role="radiogroup"
        aria-label="What happened"
        className="inline-flex max-w-full flex-wrap gap-0.5 rounded-full border border-neutral-200/80 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-900/80"
      >
        {options.map((o) => {
          const active = shown === o.value;
          return (
            <button
              key={o.value || "waiting"}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={pending}
              onClick={() => {
                if (active) return;
                setError(null);
                start(async () => {
                  setShown(o.value);
                  const res = await setJobOutcome(jobId, o.value);
                  if (!res.ok) setError(res.error);
                });
              }}
              className={`press rounded-full font-medium whitespace-nowrap transition-colors disabled:cursor-wait ${
                size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm"
              } ${
                active
                  ? o.value === "rejected"
                    ? "bg-white text-red-800 shadow-sm ring-1 ring-neutral-900/5 dark:bg-neutral-800 dark:text-red-300"
                    : "bg-white text-neutral-900 shadow-sm ring-1 ring-neutral-900/5 dark:bg-neutral-800 dark:text-white"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
