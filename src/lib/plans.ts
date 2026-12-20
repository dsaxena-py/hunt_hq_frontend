/**
 * Plans and prices. These mirror the backend (`internal/plans` limits and `billing.Offers`
 * prices); the backend enforces them and the billing page reads live numbers from
 * GET /billing. The landing page and Terms use this file, so keep all three in step.
 */
import type { CollegeLimits, Mode, PaidTier, PlanID, PlanLimits, Region, Tier } from "./types";

export const TIER_LIMITS: Record<Tier, PlanLimits> = {
  free: { searches: 1, watchlist: 1, applications: 0, resume_checks: 3, interview_preps: 1, resume_reads: 3, mock_interviews: 1, offer_plans: 1 },
  trial: { searches: 3, watchlist: 5, applications: 10, resume_checks: 5, interview_preps: 3, resume_reads: 5, mock_interviews: 2, offer_plans: 2 },
  starter: { searches: 3, watchlist: 5, applications: 10, resume_checks: 30, interview_preps: 5, resume_reads: 10, mock_interviews: 5, offer_plans: 5 },
  pro: { searches: 10, watchlist: 25, applications: 25, resume_checks: 100, interview_preps: 20, resume_reads: 20, mock_interviews: 20, offer_plans: 20 },
};

export const TIER_NAMES: Record<Tier, string> = {
  free: "Free",
  trial: "Free trial",
  starter: "Starter",
  pro: "Pro",
};

export const TIER_BLURBS: Record<Tier, string> = {
  free: "Keep one search going and try the tools now and then.",
  trial: "Everything in Starter for 14 days, with a cap on applications and resume checks.",
  starter: "For a focused search: a few roles, prepared applications every day.",
  pro: "For a wide search: more roles, more companies, more applications.",
};

/** Prices in the currency's main unit. */
export const PRICES: Record<Region, Record<PaidTier, Record<1 | 3, number>>> = {
  us: { starter: { 1: 19, 3: 49 }, pro: { 1: 39, 3: 99 } },
  in: { starter: { 1: 799, 3: 1999 }, pro: { 1: 1499, 3: 3999 } },
};

export const REGION_NAMES: Record<Region, string> = { us: "United States", in: "India" };

/** How each price list is charged. */
export const REGION_TERMS: Record<Region, string> = {
  us: "Billed in US dollars. Renews automatically until you cancel; cancel any time and keep the plan until the period ends.",
  in: "Paid once in rupees with a card issued in India. No auto-renewal: buy another pass when it ends.",
};

export function formatPrice(amount: number, region: Region) {
  return region === "in"
    ? `₹${amount.toLocaleString("en-IN")}`
    : `$${amount.toLocaleString("en-US")}`;
}

/** "a month" / "3 months" for a pass, "/month" / "every 3 months" for a subscription. */
export function periodLabel(months: number, region: Region) {
  if (region === "in") return months === 1 ? "for 1 month" : `for ${months} months`;
  return months === 1 ? "a month" : `every ${months} months`;
}

/** Savings of the 3-month price over three single months, rounded to a whole percent. */
export function savings(region: Region, plan: PaidTier) {
  const p = PRICES[region][plan];
  return Math.round((1 - p[3] / (p[1] * 3)) * 100);
}

export interface LimitRow<K extends string = keyof PlanLimits> {
  key: K;
  label: string;
  /** How the number is counted, per tier. */
  unit: (tier: Tier, n: number) => string;
}

const per = (tier: Tier, n: number, period: string) => {
  if (n === 0) return "None";
  if (tier === "trial") return `${n} in total`;
  return `${n} ${period}`;
};

export const LIMIT_ROWS: LimitRow[] = [
  { key: "searches", label: "Saved searches", unit: (_, n) => `${n}` },
  { key: "applications", label: "Prepared applications", unit: (t, n) => per(t, n, "a day") },
  { key: "resume_checks", label: "Resume checks", unit: (t, n) => per(t, n, "a month") },
  { key: "interview_preps", label: "Interview preps", unit: (t, n) => per(t, n, "a month") },
  { key: "mock_interviews", label: "Mock interviews", unit: (t, n) => per(t, n, "a month") },
  { key: "offer_plans", label: "Offer negotiation plans", unit: (t, n) => per(t, n, "a month") },
  { key: "watchlist", label: "Watchlist companies", unit: (_, n) => `${n}` },
  { key: "resume_reads", label: "Resume uploads read", unit: (t, n) => per(t, n, "a month") },
];

/*
 * College hunt: separate plans (college_starter, college_pro) with their own
 * limits. They mirror the backend's plans.CollegeLimits and the College rows
 * of billing.Offers. Students outside India pay the US prices. College plans
 * are one-time passes for 1, 3 or 6 months everywhere (no subscriptions).
 */

export const COLLEGE_TIER_LIMITS: Record<Tier, CollegeLimits> = {
  free: { programs: 5, page_reads: 2, essay_reviews: 1 },
  trial: { programs: 15, page_reads: 10, essay_reviews: 5 },
  starter: { programs: 15, page_reads: 30, essay_reviews: 20 },
  pro: { programs: 40, page_reads: 100, essay_reviews: 60 },
};

/** College lengths: a month, a term, or a whole application season. */
export const COLLEGE_MONTHS = [1, 3, 6] as const;
export type CollegeMonths = (typeof COLLEGE_MONTHS)[number];

/** College prices in the currency's main unit: one-time passes, never renewing. */
export const COLLEGE_PRICES: Record<Region, Record<PaidTier, Record<CollegeMonths, number>>> = {
  us: { starter: { 1: 9, 3: 24, 6: 39 }, pro: { 1: 19, 3: 49, 6: 79 } },
  in: { starter: { 1: 299, 3: 799, 6: 1299 }, pro: { 1: 599, 3: 1499, 6: 2499 } },
};

/** How College passes are paid, per price list. */
export const COLLEGE_REGION_TERMS: Record<Region, string> = {
  us: "Paid once in US dollars. No auto-renewal: buy another pass when it ends.",
  in: "Paid once in rupees with a card issued in India. No auto-renewal: buy another pass when it ends.",
};

/** "for 6 months": College plans are passes in every currency. */
export const passLabel = (months: number) => (months === 1 ? "for 1 month" : `for ${months} months`);

/** Savings of a longer College pass over buying single months, as a whole percent. */
export function collegeSavings(region: Region, plan: PaidTier, months: CollegeMonths) {
  const p = COLLEGE_PRICES[region][plan];
  return Math.round((1 - p[months] / (p[1] * months)) * 100);
}

export const COLLEGE_TIER_BLURBS: Record<Tier, string> = {
  free: "Keep a short list of programs and their deadlines.",
  trial: "Everything in Starter for 14 days.",
  starter: "For a focused application season: a solid shortlist.",
  pro: "For applying widely, across several countries.",
};

/** The College limits the app shows. */
export const COLLEGE_LIMIT_ROWS: LimitRow<keyof CollegeLimits>[] = [
  { key: "programs", label: "Programs on your shortlist", unit: (_, n) => `${n}` },
  { key: "page_reads", label: "Program pages read", unit: (t, n) => per(t, n, "a month") },
  { key: "essay_reviews", label: "Essay reviews and drafts", unit: (t, n) => per(t, n, "a month") },
];

/** What a product's plans cost and include, and how they're paid. */
export function productPlans(product: Mode) {
  return product === "college"
    ? {
        prices: COLLEGE_PRICES as Record<Region, Record<PaidTier, Record<number, number>>>,
        blurbs: COLLEGE_TIER_BLURBS,
        rows: COLLEGE_LIMIT_ROWS as LimitRow<string>[],
        months: [...COLLEGE_MONTHS] as number[],
        terms: COLLEGE_REGION_TERMS,
        /** Passes in every currency: no subscriptions, no promo codes. */
        passesOnly: true,
        period: (months: number) => passLabel(months),
      }
    : {
        prices: PRICES as Record<Region, Record<PaidTier, Record<number, number>>>,
        blurbs: TIER_BLURBS,
        rows: LIMIT_ROWS as LimitRow<string>[],
        months: [1, 3] as number[],
        terms: REGION_TERMS,
        passesOnly: false,
        period: (months: number, region: Region) => periodLabel(months, region),
      };
}

/** The backend's name for a paid plan of a product. */
export const planID = (product: Mode, tier: PaidTier): PlanID => (product === "college" ? `college_${tier}` : tier);

/** "Starter", "College Pro", ... for a stored plan name. */
export function planIDName(id: PlanID) {
  return id.startsWith("college_") ? `College ${TIER_NAMES[id.slice(8) as PaidTier]}` : TIER_NAMES[id as PaidTier];
}
