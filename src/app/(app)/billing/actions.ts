"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import * as api from "@/lib/api";
import type { ActionResult, PaidTier, Region } from "@/lib/types";

const valid = (region: Region, plan: PaidTier, months: number) =>
  (region === "us" || region === "in") && (plan === "starter" || plan === "pro") && (months === 1 || months === 3);

/**
 * Opens Stripe Checkout for a plan. The backend sets the price (for the
 * user's own market) and checks the promo code; this only picks the plan.
 */
export async function checkout(region: Region, plan: PaidTier, months: number, promo?: string): Promise<ActionResult> {
  if (!valid(region, plan, months)) return { ok: false, error: "Choose a plan" };
  let url: string;
  try {
    ({ url } = await api.startCheckout({ region, plan, months, promo: promo?.trim() || undefined }));
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  redirect(url);
}

/** Opens Stripe's billing page (card, invoices, cancel). */
export async function manageBilling(): Promise<ActionResult> {
  let url: string;
  try {
    ({ url } = await api.openBillingPortal());
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  redirect(url);
}

/** Moves a US subscription to another plan or period. */
export async function switchPlan(plan: PaidTier, months: number): Promise<ActionResult> {
  if (!valid("us", plan, months)) return { ok: false, error: "Choose a plan" };
  try {
    await api.changePlan({ plan, months });
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: "Plan changed." };
}

export type PromoResult = { ok: true; code: string; trialDays: number } | { ok: false; error: string };

/** Checks a promo code before checkout and says what it gives. */
export async function checkPromoCode(code: string): Promise<PromoResult> {
  const c = code.trim();
  if (!c) return { ok: false, error: "Enter a promo code" };
  try {
    const p = await api.checkPromo(c);
    return { ok: true, code: p.code, trialDays: p.trial_days };
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
}

/** Asks Hunt HQ to open in the user's country. */
export async function requestMyRegion(country: string, note: string): Promise<ActionResult> {
  try {
    await api.requestRegion({ country: country.trim() || undefined, note: note.trim() });
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: "Thanks! Your request is in." };
}
