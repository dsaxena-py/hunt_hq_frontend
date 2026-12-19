"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import * as api from "@/lib/api";
import type { ActionResult, PaidTier, Region } from "@/lib/types";

const valid = (region: Region, plan: PaidTier, months: number) =>
  (region === "us" || region === "in") && (plan === "starter" || plan === "pro") && (months === 1 || months === 3);

/** Opens Stripe Checkout for a plan. The backend sets the price; this only picks which one. */
export async function checkout(region: Region, plan: PaidTier, months: number): Promise<ActionResult> {
  if (!valid(region, plan, months)) return { ok: false, error: "Choose a plan" };
  let url: string;
  try {
    ({ url } = await api.startCheckout({ region, plan, months }));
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
