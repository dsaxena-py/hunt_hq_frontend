"use client";

import { Send } from "lucide-react";
import { useActionState, useState } from "react";

import { requestTrialExtension } from "@/app/(app)/trial/actions";

import { buttonClass, textareaClass } from "./ui";

/** "Ask for more time": a button that opens a short form. */
export function TrialRequestForm({ again }: { again?: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(requestTrialExtension, null);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${buttonClass.secondary} h-9`}>
        {again ? "Ask again" : "Ask for more time"}
      </button>
    );
  }
  return (
    <form action={action} className="anim-rise w-full max-w-xl space-y-2">
      <label htmlFor="trial-reason" className="block text-xs font-medium">
        Anything we should know? <span className="font-normal opacity-70">(optional)</span>
      </label>
      <textarea
        id="trial-reason"
        name="reason"
        rows={3}
        maxLength={1000}
        defaultValue={state && !state.ok ? state.fields?.reason : ""}
        placeholder="For example: I have interviews next week and need a few more days."
        className={`${textareaClass} bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={pending} className={`${buttonClass.primary} h-9`}>
          <Send className="size-3.5" aria-hidden />
          {pending ? "Sending…" : "Send request"}
        </button>
        <button type="button" onClick={() => setOpen(false)} disabled={pending} className={`${buttonClass.ghost} h-9`}>
          Cancel
        </button>
        {state && !state.ok && (
          <p role="alert" className="text-xs text-red-700 dark:text-red-300">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
