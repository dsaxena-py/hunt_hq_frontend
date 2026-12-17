import { Hourglass } from "lucide-react";
import Link from "next/link";

import { getProfile } from "@/lib/api";
import { getSessionToken } from "@/lib/session";
import type { Trial } from "@/lib/types";

/** Days left before the trial ends at which the notice appears. */
const WARN_DAYS = 3;

const endDate = (t: Trial) => new Date(t.ends_at).toLocaleDateString("en-US", { month: "long", day: "numeric" });

/**
 * Header chip: days left in the free trial. Hidden below the lg breakpoint, where the
 * header is full of nav labels; TrialNotice covers the last days there.
 */
export function TrialChip({ trial }: { trial: Trial }) {
  const soon = trial.active && trial.days_left <= WARN_DAYS;
  const tone = !trial.active
    ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200"
    : soon
      ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
      : "border-neutral-200 bg-white/70 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300";
  const label = trial.active ? `${trial.days_left} day${trial.days_left === 1 ? "" : "s"} left in your free trial` : "Free trial ended";
  return (
    <Link
      href="/terms#trial"
      title={trial.active ? `Free trial ends ${endDate(trial)}` : `Free trial ended ${endDate(trial)}`}
      aria-label={label}
      className={`press hidden h-8 shrink-0 lg:inline-flex items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium tabular-nums ${tone}`}
    >
      <Hourglass className="size-3.5" strokeWidth={1.8} aria-hidden />
      {trial.active ? `${trial.days_left} ${trial.days_left === 1 ? "day" : "days"} left` : "Trial ended"}
    </Link>
  );
}

/** A notice at the top of every page in the trial's last days and after it ends. */
export async function TrialNotice() {
  if (!(await getSessionToken())) return null;
  let trial;
  try {
    trial = (await getProfile()).trial;
  } catch {
    return null; // the page shows any error
  }
  if (!trial || (trial.active && trial.days_left > WARN_DAYS)) return null;
  const ended = !trial.active;
  return (
    <div
      role="status"
      className={`anim-rise mb-6 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
        ended
          ? "border-red-200 bg-red-50/80 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
          : "border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
      }`}
    >
      <Hourglass className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
      <p>
        <span className="font-medium">
          {ended
            ? `Your free trial ended on ${endDate(trial)}.`
            : `Your free trial ends in ${trial.days_left} day${trial.days_left === 1 ? "" : "s"}, on ${endDate(trial)}.`}
        </span>{" "}
        Paid plans are coming soon. We&apos;ll tell you before anything changes, and you&apos;ll never be charged without
        agreeing.{" "}
        <Link href="/terms#trial" className="underline underline-offset-2">
          How the trial works
        </Link>
      </p>
    </div>
  );
}
