"use client";

import { Trash2 } from "lucide-react";
import { useActionState, useState } from "react";

import { deleteAccount } from "@/app/auth-actions";

import { PasswordInput } from "./PasswordInput";
import { Card, SectionTitle, buttonClass, inputClass } from "./ui";
import { EXTENSION } from "@/lib/features";

const label = "mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

/** Profile page: deletes the account and everything in it, after the password and a typed DELETE. */
export function DeleteAccount({ startOpen = false }: { startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [state, action, pending] = useActionState(deleteAccount, null);
  return (
    <Card id="delete-account" className="anim-rise scroll-mt-24 space-y-5 border-red-200/70 dark:border-red-900/60">
      <SectionTitle hint="This can't be undone.">Delete account</SectionTitle>
      <p className="max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        Deletes your account and everything in it right away: your profile, resume, saved jobs and searches, prepared
        applications, interview prep, watchlist and alerts.{EXTENSION ? " The browser extension is disconnected." : ""} Applications you already
        sent stay with those employers.
      </p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className={buttonClass.danger}>
          <Trash2 className="size-4" aria-hidden />
          Delete my account…
        </button>
      ) : (
        <form action={action} className="grid max-w-md gap-4">
          <div>
            <label htmlFor="delete-password" className={label}>
              Your password
            </label>
            <PasswordInput
              id="delete-password"
              name="password"
              autoComplete="current-password"
              required
            />
          </div>
          <div>
            <label htmlFor="delete-confirm" className={label}>
              Type <span className="font-mono text-red-700 dark:text-red-400">DELETE</span> to confirm
            </label>
            <input id="delete-confirm" name="confirm" required autoComplete="off" spellCheck={false} className={inputClass} />
          </div>
          {state && !state.ok && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
              {state.error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className={buttonClass.danger}>
              {pending ? "Deleting…" : "Delete account forever"}
            </button>
            <button type="button" onClick={() => setOpen(false)} disabled={pending} className={buttonClass.ghost}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </Card>
  );
}
