"use client";

import { Check, Copy } from "lucide-react";
import { useActionState, useState, useTransition } from "react";

import { saveOffer, setOfferResult, startOfferPlan } from "@/app/feature-actions";
import { OFFER_PRIORITIES } from "@/lib/format";
import type { ActionResult, Offer, OfferResult } from "@/lib/types";

import { buttonClass, inputClass, textareaClass } from "./ui";

const label = "mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400";
const hint = "mt-1 block text-xs text-neutral-500";

const num = (n: number | undefined) => (n ? String(n) : "");

/** The offer's details. */
export function OfferForm({
  jobId,
  offer,
  currency,
  priorities,
}: {
  jobId: number;
  offer: Offer | null;
  currency: string;
  priorities: string[];
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(saveOffer.bind(null, jobId), null);
  const f = state && !state.ok ? state.fields : undefined;
  const v = (k: string, fallback: string) => f?.[k] ?? fallback;
  const picked = new Set(f ? (f.priorities ? f.priorities.split(",") : []) : (offer?.priorities ?? []));
  return (
    <form action={action} key={JSON.stringify(f ?? offer?.updated_at ?? "")} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[7rem_1fr_1fr_1fr]">
        <label>
          <span className={label}>Currency</span>
          <input name="currency" defaultValue={v("currency", offer?.currency || currency)} maxLength={3} required className={`${inputClass} uppercase`} />
        </label>
        <label>
          <span className={label}>Base salary (yearly)</span>
          <input name="base" inputMode="decimal" defaultValue={v("base", num(offer?.base))} required placeholder="150000" className={inputClass} />
        </label>
        <label>
          <span className={label}>Bonus (yearly)</span>
          <input name="bonus" inputMode="decimal" defaultValue={v("bonus", num(offer?.bonus))} className={inputClass} />
        </label>
        <label>
          <span className={label}>Sign-on bonus</span>
          <input name="sign_on" inputMode="decimal" defaultValue={v("sign_on", num(offer?.sign_on))} className={inputClass} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className={label}>Equity</span>
          <input name="equity" defaultValue={v("equity", offer?.equity ?? "")} maxLength={300} placeholder="e.g. 4,000 RSUs over 4 years" className={inputClass} />
        </label>
        <label>
          <span className={label}>Equity value per year (if known)</span>
          <input name="equity_value" inputMode="decimal" defaultValue={v("equity_value", num(offer?.equity_value))} className={inputClass} />
        </label>
        <label>
          <span className={label}>Location or work setup</span>
          <input name="location" defaultValue={v("location", offer?.location ?? "")} maxLength={120} className={inputClass} />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label>
            <span className={label}>Start date</span>
            <input type="date" name="start_date" defaultValue={v("start_date", offer?.start_date ?? "")} className={`${inputClass} dark:scheme-dark`} />
          </label>
          <label>
            <span className={label}>Answer by</span>
            <input type="date" name="deadline" defaultValue={v("deadline", offer?.deadline ?? "")} className={`${inputClass} dark:scheme-dark`} />
          </label>
        </div>
      </div>
      <label className="block">
        <span className={label}>Other offers or interviews</span>
        <textarea name="other_offers" defaultValue={v("other_offers", offer?.other_offers ?? "")} maxLength={1000} className={textareaClass} />
        <span className={hint}>Only what you&apos;re happy to mention. The plan never invents a competing offer.</span>
      </label>
      <label className="block">
        <span className={label}>Notes</span>
        <textarea name="notes" defaultValue={v("notes", offer?.notes ?? "")} maxLength={2000} className={textareaClass} />
        <span className={hint}>Anything the recruiter said, what you&apos;d walk away over, constraints.</span>
      </label>
      <fieldset>
        <legend className={label}>What matters most (up to 5)</legend>
        <div className="flex flex-wrap gap-2">
          {priorities.map((p) => (
            <label
              key={p}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-200 px-3 py-1.5 text-sm has-checked:border-neutral-900 has-checked:bg-neutral-900 has-checked:text-white dark:border-neutral-700 dark:has-checked:border-neutral-100 dark:has-checked:bg-neutral-100 dark:has-checked:text-neutral-900"
            >
              <input type="checkbox" name="priorities" value={p} defaultChecked={picked.has(p)} className="sr-only" />
              {OFFER_PRIORITIES[p] ?? p}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Saving…" : offer ? "Save changes" : "Save offer"}
        </button>
        {state && (
          <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"}`}>
            {state.ok ? state.message : state.error}
          </p>
        )}
      </div>
    </form>
  );
}

/** Asks Claude for the plan. */
export function PlanButton({ jobId, label: text, variant = "primary" }: { jobId: number; label: string; variant?: "primary" | "secondary" }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={pending}
        className={buttonClass[variant]}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await startOfferPlan(jobId);
            if (!res.ok) setError(res.error);
          })
        }
      >
        {pending ? "Starting…" : text}
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

export function CopyText({ text, label: name = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={buttonClass.secondary}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}
    >
      {done ? <Check className="size-4" strokeWidth={2} aria-hidden /> : <Copy className="size-4" strokeWidth={1.8} aria-hidden />}
      {done ? "Copied" : name}
    </button>
  );
}

const resultOptions: { value: OfferResult; label: string }[] = [
  { value: "negotiating", label: "Negotiating" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
];

/** How it ended, and the base they settled on. */
export function OfferResultForm({ jobId, offer }: { jobId: number; offer: Offer }) {
  const [result, setResult] = useState<OfferResult>(offer.result);
  const [base, setBase] = useState(num(offer.final_base));
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const n = base ? Number(base.replace(/[,\s]/g, "")) : 0;
        if (!Number.isFinite(n) || n < 0) return setMsg({ ok: false, text: "Enter the base as a plain number." });
        start(async () => {
          const res = await setOfferResult(jobId, result, n);
          setMsg(res.ok ? { ok: true, text: "Saved." } : { ok: false, text: res.error });
        });
      }}
    >
      <label>
        <span className={label}>Where it stands</span>
        <select value={result} onChange={(e) => setResult(e.target.value as OfferResult)} className={`${inputClass} dark:scheme-dark`}>
          <option value="">Not decided</option>
          {resultOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className={label}>Final base ({offer.currency})</span>
        <input value={base} onChange={(e) => setBase(e.target.value)} inputMode="decimal" className={inputClass} />
      </label>
      <button type="submit" disabled={pending} className={buttonClass.secondary}>
        {pending ? "Saving…" : "Save"}
      </button>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"}`}>
          {msg.text}
        </p>
      )}
    </form>
  );
}
