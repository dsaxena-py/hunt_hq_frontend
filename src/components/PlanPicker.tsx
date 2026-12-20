"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState, useTransition } from "react";

import { checkPromoCode, checkout, switchPlan } from "@/app/(app)/billing/actions";
import { REGION_NAMES, TIER_NAMES, formatPrice, planID, productPlans } from "@/lib/plans";
import type { Mode, PaidTier, Plan, Region, Tier } from "@/lib/types";

import { ActionButton } from "./ActionButton";
import { buttonClass, inputClass } from "./ui";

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
 * Free, Starter and Pro side by side, in the user's market and period. Jobs:
 * US subscriptions or India passes for 1 or 3 months; a US subscriber switches
 * plans in place, and a promo code starts a US subscription with free days.
 * College: one-time passes for 1, 3 or 6 months in every currency. Buying
 * goes through Stripe Checkout.
 */
export function PlanPicker({
  product = "jobs",
  plan,
  tiers,
  market,
  enabled,
  blocked,
  initialPromo = "",
}: {
  /** Jobs or College plans. */
  product?: Mode;
  plan: Plan;
  tiers: Record<Tier, Record<string, number>>;
  /** The user's market, from the backend. */
  market: Region;
  enabled: boolean;
  /** Why plans can't be bought now (another product's paid plan is running). */
  blocked?: string;
  /** A code from the link (?promo=), checked when the page opens. */
  initialPromo?: string;
}) {
  const { prices: PRICES, blurbs: TIER_BLURBS, rows: LIMIT_ROWS, months: lengths, terms, passesOnly, period } = productPlans(product);
  const savings = (r: Region, t: PaidTier, m: number) => Math.round((1 - PRICES[r][t][m] / (PRICES[r][t][1] * m)) * 100);
  const subscribed = plan.paid && plan.renews;
  const hasPass = plan.paid && !plan.renews;
  // Jobs: a subscription is managed on US prices and a pass on India's,
  // whatever the market now. College passes follow the market.
  const region: Region = passesOnly ? market : subscribed ? "us" : hasPass ? "in" : market;
  const pass = passesOnly || region === "in";
  const [months, setMonths] = useState<number>(plan.paid && plan.months && lengths.includes(plan.months) ? plan.months : 1);
  const [promo, setPromo] = useState<{ code: string; trialDays: number } | null>(null);
  const canPromo = enabled && !blocked && !pass && !plan.paid;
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
    if (blocked) {
      return <p className="text-sm text-neutral-500">{blocked}</p>;
    }
    const id = planID(product, t);
    if (subscribed && passesOnly) {
      // An older College subscription: it runs until it's cancelled.
      return <p className="text-sm text-neutral-500">Manage or cancel your subscription in Manage billing.</p>;
    }
    if (subscribed) {
      if (plan.tier === t && plan.months === months) return <Current />;
      return (
        <ActionButton
          variant={t === "pro" ? "primary" : "secondary"}
          action={() => switchPlan(id, months)}
          pendingText="Changing…"
          confirm={`Switch to ${name}, ${formatPrice(PRICES.us[t][months], "us")} ${period(months, "us")}? The difference is charged or credited now.`}
        >
          Switch to {name}
        </ActionButton>
      );
    }
    if (plan.paid && plan.tier === "pro" && t === "starter") {
      return <p className="text-sm text-neutral-500">You have Pro until it ends.</p>;
    }
    const verb = plan.paid && plan.tier === t ? (pass ? "Add" : "Renew") : pass ? "Buy" : "Get";
    let label = pass ? `${verb} ${months === 1 ? "1 month" : `${months} months`}` : `${verb} ${name}`;
    if (promo && canPromo) label = `Start ${promo.trialDays} days free`;
    return (
      <ActionButton
        variant={t === "pro" ? "primary" : "secondary"}
        action={() => checkout(region, id, months, canPromo ? promo?.code : undefined)}
        pendingText="Opening checkout…"
      >
        {label}
      </ActionButton>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-neutral-500">Prices for {REGION_NAMES[region]}</span>
        <Segmented
          id="months"
          label="Period"
          value={months}
          onChange={setMonths}
          options={lengths.map((m) => ({
            value: m,
            label: m === 1 ? "1 month" : `${m} months · save ${savings(region, "pro", m)}%`,
          }))}
        />
      </div>
      <p className="max-w-2xl text-sm text-neutral-500">{terms[region]}</p>
      {canPromo && <PromoField applied={promo} onApply={setPromo} initial={initialPromo} />}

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
                  {tier === "free" ? "forever" : period(months, region)}
                </span>
              </p>
              {tier !== "free" && promo && canPromo && (
                <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Free for {promo.trialDays} days, then {formatPrice(PRICES[region][tier as PaidTier][months], region)} {period(months, region)}
                </p>
              )}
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

/** "Have a promo code?": checks a code and shows what it gives. */
function PromoField({
  applied,
  onApply,
  initial,
}: {
  applied: { code: string; trialDays: number } | null;
  onApply: (p: { code: string; trialDays: number } | null) => void;
  initial: string;
}) {
  const [open, setOpen] = useState(initial !== "");
  const [code, setCode] = useState(initial);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const tried = useRef(false);

  function apply(c: string) {
    setError("");
    startTransition(async () => {
      const res = await checkPromoCode(c);
      if (res.ok) onApply({ code: res.code, trialDays: res.trialDays });
      else setError(res.error);
    });
  }

  // A code from the link is checked once, when the page opens.
  useEffect(() => {
    if (initial && !tried.current) {
      tried.current = true;
      apply(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  if (applied) {
    return (
      <p role="status" className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-medium text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">
          {applied.code} · {applied.trialDays} days free
        </span>
        <span className="text-neutral-500">Your card is saved at checkout and first charged after the free days. Cancel before then and you pay nothing.</span>
        <button
          type="button"
          onClick={() => {
            onApply(null);
            setCode("");
          }}
          className="text-neutral-500 underline underline-offset-2 hover:text-neutral-900 dark:hover:text-white"
        >
          Remove
        </button>
      </p>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-neutral-600 underline underline-offset-2 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white">
        Have a promo code?
      </button>
    );
  }
  return (
    <form
      className="flex flex-wrap items-start gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        apply(code);
      }}
    >
      <label htmlFor="promo" className="sr-only">
        Promo code
      </label>
      <input
        id="promo"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        maxLength={40}
        autoComplete="off"
        placeholder="Promo code"
        className={`${inputClass} w-48 uppercase`}
      />
      <button type="submit" disabled={pending || !code.trim()} className={buttonClass.secondary}>
        {pending ? "Checking…" : "Apply"}
      </button>
      {error && (
        <p role="alert" className="basis-full text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}
