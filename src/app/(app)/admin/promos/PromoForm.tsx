"use client";

import { useActionState } from "react";

import { createPromo } from "@/app/(app)/admin/actions";
import { buttonClass, inputClass } from "@/components/ui";

const label = "mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400";

/** Makes a new promo code. */
export function PromoForm() {
  const [state, action, pending] = useActionState(createPromo, null);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="code" className={label}>
            Code
          </label>
          <input id="code" name="code" required maxLength={40} placeholder="LAUNCH14" pattern="[A-Za-z0-9_\-]+" className={`${inputClass} uppercase`} />
        </div>
        <div>
          <label htmlFor="trial_days" className={label}>
            Free days
          </label>
          <input id="trial_days" name="trial_days" type="number" min={1} max={90} defaultValue={14} className={inputClass} />
        </div>
        <div>
          <label htmlFor="max_uses" className={label}>
            Uses <span className="font-normal opacity-70">(empty: no limit)</span>
          </label>
          <input id="max_uses" name="max_uses" type="number" min={0} placeholder="No limit" className={inputClass} />
        </div>
        <div>
          <label htmlFor="expires_at" className={label}>
            Last day <span className="font-normal opacity-70">(optional)</span>
          </label>
          <input id="expires_at" name="expires_at" type="date" className={inputClass} />
        </div>
        <div>
          <label htmlFor="note" className={label}>
            Note <span className="font-normal opacity-70">(only admins see it)</span>
          </label>
          <input id="note" name="note" maxLength={200} placeholder="Newsletter, Dec" className={inputClass} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Creating…" : "Create code"}
        </button>
        {state && (
          <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-300"}`}>
            {state.ok ? state.message : state.error}
          </p>
        )}
      </div>
    </form>
  );
}
