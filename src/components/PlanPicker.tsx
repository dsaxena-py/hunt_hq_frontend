"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

import { checkout, switchPlan } from "@/app/(app)/billing/actions";
import { LIMIT_ROWS, PRICES, REGION_NAMES, REGION_TERMS, TIER_BLURBS, TIER_NAMES, formatPrice, periodLabel, savings } from "@/lib/plans";
import type { PaidTier, Plan, PlanLimits, Region, Tier } from "@/lib/types";

import { ActionButton } from "./ActionButton";

type Months = 1 | 3;

function Segmented<T extends string | number>({
  id,
  value,
  options,
  onChange,
  label,
}: {
  id: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-neutral-200 bg-white/70 p-1 dark:border-neutral-800 dark:bg-neutral-900/60">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${on ? "text-neutral-50 dark:text-neutral-900" : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"}`}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-full bg-neutral-900 dark:bg-neutral-100"
                transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Free, Starter and Pro side by side, with the US or India price list and the 1- or 3-month
 * period. Buying goes through Stripe Checkout; a US subscriber switches plans in place.
 */
export function PlanPicker({
  plan,
  tiers,
  defaultRegion,
  enabled,
}: {
  plan: Plan;
  tiers: Record<Tier, PlanLimits>;
  defaultRegion: Region;
  enabled: boolean;
}) {
  const subscribed = plan.paid && plan.renews;
  const hasPass = plan.paid && !plan.renews;
  const [region, setRegion] = useState<Region>(subscribed ? "us" : hasPass ? "in" : defaultRegion);
  const [months, setMonths] = useState<Months>(plan.paid && plan.months === 3 ? 3 : 1);
  const order: Tier[] = ["free", "starter", "pro"];

  function cta(tier: Tier) {
    if (tier === "free") {
      return plan.tier === "free" ? <Current /> : null;
    }
    const t = tier as PaidTier;
    const name = TIER_NAMES[t];
    if (!enabled) {
      return <p className="text-sm text-neutral-500">Payments open soon.</p>;
    }
    if (subscribed) {
      if (region === "in") return <p className="text-sm text-neutral-500">You have a US subscription. Change it on the US prices.</p>;
      if (plan.tier === t && plan.months === months) return <Current />;
      return (
        <ActionButton
          variant={t === "pro" ? "primary" : "secondary"}
          action={() => switchPlan(t, months)}
          pendingText="Changing…"
          confirm={`Switch to ${name}, ${formatPrice(PRICES.us[t][months], "us")} ${periodLabel(months, "us")}? The difference is charged or credited now.`}
        >
          Switch to {name}
        </ActionButton>
      );
    }
    if (hasPass && region === "us") {
      return <p className="text-sm text-neutral-500">You have a pass until it ends. You can subscribe after that.</p>;
    }
    if (plan.paid && plan.tier === "pro" && t === "starter") {
      return <p className="text-sm text-neutral-500">You have Pro until it ends.</p>;
    }
    const verb = plan.paid && plan.tier === t ? (region === "in" ? "Add" : "Renew") : region === "in" ? "Buy" : "Get";
    const label = region === "in" ? `${verb} ${months === 1 ? "1 month" : "3 months"}` : `${verb} ${name}`;
    return (
      <ActionButton variant={t === "pro" ? "primary" : "secondary"} action={() => checkout(region, t, months)} pendingText="Opening checkout…">
        {label}
      </ActionButton>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          id="region"
          label="Prices for"
          value={region}
          onChange={setRegion}
          options={(["us", "in"] as Region[]).map((r) => ({ value: r, label: REGION_NAMES[r] }))}
        />
        <Segmented
          id="months"
          label="Period"
          value={months}
          onChange={setMonths}
          options={[
            { value: 1 as Months, label: "1 month" },
            { value: 3 as Months, label: `3 months · save ${savings(region, "pro")}%` },
          ]}
        />
      </div>
      <p className="max-w-2xl text-sm text-neutral-500">{REGION_TERMS[region]}</p>

      <div className="grid gap-4 md:grid-cols-3">
        {order.map((tier, i) => {
          const limits = tiers[tier];
          const featured = tier === "pro";
          const current = plan.tier === tier || (tier === "starter" && plan.tier === "trial");
          return (
            <div
              key={tier}
              style={{ "--i": i } as React.CSSProperties}
              className={`anim-rise flex flex-col rounded-3xl border bg-white/70 p-6 dark:bg-neutral-900/50 ${
                featured
                  ? "border-neutral-900 ring-1 ring-neutral-900 dark:border-neutral-100 dark:ring-neutral-100"
                  : "border-neutral-200 dark:border-neutral-800"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-3xl">{TIER_NAMES[tier]}</h3>
                {current && plan.tier !== "trial" && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">
                    Your plan
                  </span>
                )}
                {current && plan.tier === "trial" && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                    Like your trial
                  </span>
                )}
              </div>
              <p className={`mt-1 text-sm text-neutral-500`}>{TIER_BLURBS[tier]}</p>
              <p className="mt-5 flex items-baseline gap-1.5">
                <span className="font-display text-5xl tabular-nums">
                  {tier === "free" ? (region === "in" ? "₹0" : "$0") : formatPrice(PRICES[region][tier as PaidTier][months], region)}
                </span>
                <span className={`text-sm text-neutral-500`}>
                  {tier === "free" ? "forever" : periodLabel(months, region)}
                </span>
              </p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {LIMIT_ROWS.map((row) => {
                  const n = limits[row.key];
                  return (
                    <li key={row.key} className={`flex items-start gap-2 ${n === 0 ? "opacity-50" : ""}`}>
                      <Check className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden />
                      <span className="flex-1">{row.label}</span>
                      <span className="font-medium tabular-nums">{n === 0 ? "None" : row.unit(tier, n)}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 min-h-10">{cta(tier)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Current() {
  return <p className="text-sm font-medium opacity-75">Your current plan</p>;
}
