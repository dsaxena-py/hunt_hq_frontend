"use server";

import { refresh } from "next/cache";

import * as api from "@/lib/api";
import type { ActionResult } from "@/lib/types";

/** Makes a promo code (admins). */
export async function createPromo(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const text = (k: string) => String(fd.get(k) ?? "").trim();
  const num = (k: string) => (text(k) === "" ? 0 : Number(text(k)));
  const body = {
    code: text("code").toUpperCase(),
    trial_days: num("trial_days"),
    max_uses: num("max_uses"),
    expires_at: text("expires_at"),
    note: text("note"),
  };
  if (!body.code) return { ok: false, error: "Enter a code" };
  if (!Number.isInteger(body.trial_days) || !Number.isInteger(body.max_uses)) return { ok: false, error: "Days and uses must be whole numbers" };
  try {
    await api.createPromoCode(body);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true, message: `${body.code} is live.` };
}

/** Switches a promo code on or off (admins). */
export async function setPromoActive(id: number, active: boolean): Promise<ActionResult> {
  try {
    await api.setPromoCodeActive(id, active);
  } catch (err) {
    return { ok: false, error: api.apiErrorMessage(err) };
  }
  refresh();
  return { ok: true };
}
