"use client";

import { useState, useTransition } from "react";

import { setProgramStatus } from "@/app/college-actions";
import { PROGRAM_STATUSES } from "@/lib/college";
import type { ProgramStatus } from "@/lib/types";

/** Moves a shortlisted program to another status right away. */
export function ProgramStatusSelect({ id, status, label }: { id: number; status: ProgramStatus; label: string }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <select
        aria-label={`Status of ${label}`}
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as ProgramStatus;
          const before = value;
          setValue(next);
          setError("");
          startTransition(async () => {
            const res = await setProgramStatus(id, next);
            if (!res.ok) {
              setValue(before);
              setError(res.error);
            }
          });
        }}
        className="h-8 rounded-full border border-neutral-200 bg-white/80 px-2.5 text-xs font-medium dark:border-neutral-700 dark:bg-neutral-900"
      >
        {PROGRAM_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      {error && (
        <span role="alert" className="text-xs text-red-700 dark:text-red-400">
          {error}
        </span>
      )}
    </span>
  );
}
