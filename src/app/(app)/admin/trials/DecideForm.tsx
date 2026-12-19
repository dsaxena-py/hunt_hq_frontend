"use client";

import { Check, X } from "lucide-react";
import { useActionState, useState } from "react";

import { decideTrialRequest } from "@/app/(app)/trial/actions";
import { buttonClass, inputClass, textareaClass } from "@/components/ui";

/** Approve (with a number of days) or decline one extension request. */
export function DecideForm({ id }: { id: number }) {
  const [approveState, approve, approving] = useActionState(decideTrialRequest.bind(null, id, "approve"), null);
  const [declineState, decline, declining] = useActionState(decideTrialRequest.bind(null, id, "decline"), null);
  const [days, setDays] = useState("7");
  const [response, setResponse] = useState("");
  const busy = approving || declining;
  const state = approving ? approveState : declining ? declineState : (declineState ?? approveState);
  return (
    <form className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <div>
          <label htmlFor={`days-${id}`} className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Add
          </label>
          <select
            id={`days-${id}`}
            name="days"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className={inputClass}
          >
            {[3, 7, 14, 30].map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor={`response-${id}`}
            className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400"
          >
            Reply <span className="font-normal opacity-70">(optional, the user sees it)</span>
          </label>
          <textarea
            id={`response-${id}`}
            name="response"
            rows={2}
            maxLength={1000}
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            className={`${textareaClass} min-h-11`}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" formAction={approve} disabled={busy} className={buttonClass.primary}>
          <Check className="size-4" aria-hidden />
          {approving ? "Approving…" : `Approve ${days} days`}
        </button>
        <button type="submit" formAction={decline} disabled={busy} className={buttonClass.danger}>
          <X className="size-4" aria-hidden />
          {declining ? "Declining…" : "Decline"}
        </button>
        {state && !state.ok && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-300">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
