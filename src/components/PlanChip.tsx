import { CreditCard, Hourglass, Sparkles } from "lucide-react";
import Link from "next/link";

import { TIER_NAMES } from "@/lib/plans";
import type { Plan, Trial } from "@/lib/types";

/** Days left before the trial ends at which the chip turns amber. */
const WARN_DAYS = 3;

/**
 * Header chip with the user's plan, linking to /billing. Hidden below the lg breakpoint,
 * where the header is full of nav labels; the card icon next to it covers smaller screens.
 */
export function PlanChip({ plan, trial }: { plan: Plan; trial?: Trial }) {
  const base = "press hidden h-8 shrink-0 lg:inline-flex items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium tabular-nums";
  if (plan.tier === "trial" && trial) {
    const soon = trial.days_left <= WARN_DAYS;
    const tone = soon
      ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
      : "border-neutral-200 bg-white/70 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300";
    const label = `${trial.days_left} day${trial.days_left === 1 ? "" : "s"} left in your free trial`;
    return (
      <Link href="/billing" transitionTypes={["nav-tab"]} aria-label={label} title={label} className={`${base} ${tone}`}>
        <Hourglass className="size-3.5" strokeWidth={1.8} aria-hidden />
        {trial.days_left} {trial.days_left === 1 ? "day" : "days"} left
      </Link>
    );
  }
  if (plan.tier === "free") {
    return (
      <Link
        href="/billing"
        transitionTypes={["nav-tab"]}
        title="You're on the Free plan. See plans"
        className={`${base} border-neutral-200 bg-white/70 text-neutral-600 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300 dark:hover:text-white`}
      >
        <CreditCard className="size-3.5" strokeWidth={1.8} aria-hidden />
        Free · Upgrade
      </Link>
    );
  }
  return (
    <Link
      href="/billing"
      transitionTypes={["nav-tab"]}
      title={`${TIER_NAMES[plan.tier]} plan`}
      className={`${base} border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200`}
    >
      <Sparkles className="size-3.5" strokeWidth={1.8} aria-hidden />
      {TIER_NAMES[plan.tier]}
    </Link>
  );
}
