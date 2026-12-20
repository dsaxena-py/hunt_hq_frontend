import { CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import type { CSSProperties } from "react";

import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { PlanPicker } from "@/components/PlanPicker";
import { Card, ErrorBox, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getBilling, getProfile } from "@/lib/api";
import { countryName } from "@/lib/format";
import { COLLEGE_TIER_LIMITS, TIER_LIMITS, TIER_NAMES, planIDName, productPlans } from "@/lib/plans";
import type { BillingState, Mode, Payment, Plan, ProfileResponse, Tier } from "@/lib/types";

import { manageBilling } from "./actions";

export const metadata = { title: "Plans · Hunt HQ" };

export default function BillingPage({ searchParams }: PageProps<"/billing">) {
  return (
    <PageTransition>
      <Reveal fallback={<SkeletonList rows={3} />}>
        <BillingView searchParams={searchParams} />
      </Reveal>
    </PageTransition>
  );
}

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

function money(p: Payment) {
  const n = p.amount / 100;
  return p.currency === "inr" ? `₹${n.toLocaleString("en-IN")}` : `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 })}`;
}

/** One line on where the plan stands. */
function planLine(plan: Plan, product: Mode) {
  const until = plan.until ? longDate(plan.until) : "";
  switch (plan.tier) {
    case "trial":
      return `Your free trial runs until ${until}. After that you move to the Free plan unless you choose one below.`;
    case "free":
      return product === "college"
        ? "A short list of programs, free. Upgrade any time for a longer one."
        : "One search and a few tools each month, free. Upgrade any time to prepare applications.";
  }
  if (plan.renews) {
    if (plan.status === "past_due") return `Your last renewal payment didn't go through. Update your card with Manage billing to keep ${TIER_NAMES[plan.tier]} after ${until}.`;
    return plan.cancels
      ? `Canceled: you keep ${TIER_NAMES[plan.tier]} until ${until}, then move to Free.`
      : `Renews on ${until}, ${plan.months === 3 ? "every 3 months" : "monthly"}.`;
  }
  return `Your pass runs until ${until}. It doesn't renew: buy another below to keep going.`;
}

async function BillingView({ searchParams }: { searchParams: PageProps<"/billing">["searchParams"] }) {
  const sp = await searchParams;
  const result = Array.isArray(sp.checkout) ? sp.checkout[0] : sp.checkout;
  // A link like /billing?promo=CODE fills in the code.
  const promo = (Array.isArray(sp.promo) ? sp.promo[0] : sp.promo)?.slice(0, 40) ?? "";
  let data: BillingState;
  let profile: ProfileResponse;
  try {
    [data, profile] = await Promise.all([getBilling(), getProfile()]);
  } catch (err) {
    return <ErrorBox title="Couldn't load your plan" message={apiErrorMessage(err)} />;
  }
  const { plan } = data;
  const product: Mode = data.product === "college" ? "college" : "jobs";
  const college = product === "college";
  const name = (tier: Tier) => (college && tier !== "free" && tier !== "trial" ? `College ${TIER_NAMES[tier]}` : TIER_NAMES[tier]);
  // Limits, usage and tiers of the product the user is in.
  const rows = productPlans(product).rows;
  const limits: Record<string, number> = { ...(college ? (plan.college ?? COLLEGE_TIER_LIMITS[plan.tier]) : plan.limits) };
  const usage: Record<string, number> = { ...(college ? data.college_usage : data.usage) };
  const tiers = (college ? (data.college_tiers ?? COLLEGE_TIER_LIMITS) : (data.tiers ?? TIER_LIMITS)) as unknown as Record<Tier, Record<string, number>>;
  // One paid plan at a time: the other product's plan blocks buying this one.
  const other = college ? profile.plan : profile.college_plan;
  const blocked =
    other?.paid && !plan.paid
      ? `You have ${college ? "the Jobs" : "a College"} plan until ${other.until ? longDate(other.until) : "it ends"}. An account holds one paid plan at a time.`
      : undefined;
  // Stripe's webhook can land a few seconds after the redirect back here.
  const waiting = result === "done" && !plan.paid;

  return (
    <div className="space-y-10">
      <section className="anim-rise relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-amber-50/60 px-6 py-7 sm:px-9 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-amber-950/20">
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">{college ? "College plans" : "Plans"}</p>
            <h1 className="mt-2 text-4xl leading-[1.05] text-neutral-900 sm:text-5xl dark:text-neutral-50">
              You&apos;re on <em className="text-neutral-500">{plan.tier === "trial" ? "the free trial" : name(plan.tier)}.</em>
            </h1>
            <p className="mt-3 text-[15px] text-neutral-600 dark:text-neutral-400">{planLine(plan, product)}</p>
          </div>
          {data.has_customer && (
            <ActionButton action={manageBilling} pendingText="Opening…">
              <CreditCard className="size-4" strokeWidth={1.8} aria-hidden />
              Manage billing
            </ActionButton>
          )}
        </div>
      </section>

      {waiting && (
        <div role="status" className="anim-rise flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white/70 px-4 py-3 text-sm dark:border-neutral-800 dark:bg-neutral-900/60">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Payment received. Your plan turns on in a moment.
          <AutoRefresh active intervalMs={3000} maxMs={60_000} />
        </div>
      )}
      {result === "done" && plan.paid && (
        <div role="status" className="anim-rise flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 className="size-4" aria-hidden />
          Thanks! {name(plan.tier)} is on.
        </div>
      )}
      {result === "canceled" && (
        <p role="status" className="anim-rise rounded-2xl border border-neutral-200 bg-white/70 px-4 py-3 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300">
          Checkout was canceled. You haven&apos;t been charged.
        </p>
      )}

      <section className="space-y-4">
        <SectionTitle hint={plan.tier === "trial" ? "Counted over the whole trial" : "Monthly allowances count over the last 30 days"}>
          What you&apos;ve used
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row, i) => {
            const limit = limits[row.key] ?? 0;
            const used = usage[row.key] ?? 0;
            const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 100;
            const full = used >= limit;
            const suffix =
              row.key === "applications" ? (plan.tier === "trial" ? "in the trial" : "in 24 hours") : row.key === "searches" || row.key === "watchlist" ? "saved" : row.key === "programs" ? "" : plan.tier === "trial" ? "in the trial" : "in 30 days";
            return (
              <Card key={row.key} className="anim-rise space-y-2 p-4" style={{ "--i": i } as CSSProperties}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="text-neutral-600 dark:text-neutral-400">{row.label}</span>
                  <span className="font-medium tabular-nums">
                    {limit === 0 ? "Not included" : `${used} of ${limit}`}
                  </span>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-neutral-200/80 dark:bg-neutral-800"
                  role="meter"
                  aria-label={row.label}
                  aria-valuemin={0}
                  aria-valuemax={limit}
                  aria-valuenow={Math.min(used, limit)}
                >
                  <div
                    className={`h-full rounded-full ${limit === 0 ? "bg-neutral-300 dark:bg-neutral-700" : full ? "bg-amber-500" : "bg-neutral-800 dark:bg-neutral-200"}`}
                    style={{ width: `${limit === 0 ? 0 : pct}%` }}
                  />
                </div>
                {limit > 0 && suffix && <p className="text-xs text-neutral-500">{suffix}</p>}
              </Card>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <SectionTitle hint={college ? "College hunt has its own plans. The free trial covers both Jobs and College hunt." : undefined}>Plans</SectionTitle>
        {blocked && (
          <p role="status" className="max-w-2xl rounded-2xl border border-neutral-200 bg-white/70 px-4 py-3 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300">
            {blocked} You can buy {college ? "a College plan" : "a Jobs plan"} once it ends{other?.renews ? " or after you cancel it in Manage billing" : ""}.
          </p>
        )}
        {data.region === "" && !plan.paid ? (
          <p className="max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
            Plans aren&apos;t sold in {countryName(data.country) || "your country"} yet. Ask for it in the note at the top of the page.
          </p>
        ) : (
          <PlanPicker
            product={product}
            plan={plan}
            tiers={tiers}
            blocked={blocked ? "One paid plan at a time." : undefined}
            market={data.region === "" ? "us" : data.region}
            enabled={data.enabled}
            initialPromo={promo}
          />
        )}
      </section>

      {data.payments.length > 0 && (
        <section className="space-y-4">
          <SectionTitle count={data.payments.length}>Payments</SectionTitle>
          <div className="overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-left text-xs text-neutral-500 dark:bg-neutral-900">
                <tr>
                  <th className="px-4 py-2 font-medium">Date</th>
                  <th className="px-4 py-2 font-medium">Plan</th>
                  <th className="px-4 py-2 font-medium">Amount</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((p) => (
                  <tr key={p.id} className="border-t border-neutral-200 align-top dark:border-neutral-800">
                    <td className="px-4 py-2 whitespace-nowrap">{longDate(p.created_at)}</td>
                    <td className="px-4 py-2">
                      {planIDName(p.plan)}, {p.months === 1 ? "1 month" : `${p.months} months`}
                      {p.renews ? " subscription" : " pass"}
                    </td>
                    <td className="px-4 py-2 tabular-nums">{money(p)}</td>
                    <td className="px-4 py-2">
                      {p.status === "paid" ? "Paid" : "Refunded"}
                      {p.note && <p className="mt-1 max-w-xs text-xs text-neutral-500">{p.note}</p>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.has_customer && <p className="text-xs text-neutral-500">Receipts and invoices are in Manage billing.</p>}
        </section>
      )}
    </div>
  );
}
