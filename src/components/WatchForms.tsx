"use client";

import { useActionState } from "react";

import { addWatch, updateWatch } from "@/app/feature-actions";
import type { ActionResult, WatchedCompany } from "@/lib/types";

import { buttonClass, inputClass } from "./ui";

const label = "mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400";

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return state.ok ? (
    <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
      {state.message}
    </p>
  ) : (
    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
      {state.error}
    </p>
  );
}

const fieldsOf = (state: ActionResult | null) => (state && !state.ok ? (state.fields ?? {}) : {});

/** Adds a company to watch from its Greenhouse, Lever or Ashby careers page. */
export function WatchForm({ disabled }: { disabled?: boolean }) {
  const [state, action, pending] = useActionState(addWatch, null);
  const f = fieldsOf(state);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="watch-link" className={label}>
            Careers page on Greenhouse, Lever or Ashby
          </label>
          <input
            id="watch-link"
            name="link"
            required
            defaultValue={f.link}
            placeholder="https://jobs.lever.co/company"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="watch-name" className={label}>
            Company name (optional)
          </label>
          <input id="watch-name" name="name" defaultValue={f.name} placeholder="Taken from the link" className={inputClass} />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="watch-keywords" className={label}>
            Roles (optional, comma-separated)
          </label>
          <input
            id="watch-keywords"
            name="keywords"
            defaultValue={f.keywords}
            placeholder="Your search roles, if empty"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="watch-location" className={label}>
            Location (optional)
          </label>
          <input id="watch-location" name="location" defaultValue={f.location} placeholder="New York, or remote" className={inputClass} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending || disabled} className={buttonClass.primary}>
          {pending ? "Checking their board…" : "Watch company"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

/** Changes what a watch matches. */
export function WatchEditForm({ watch }: { watch: WatchedCompany }) {
  const [state, action, pending] = useActionState(updateWatch.bind(null, watch.id), null);
  const f = fieldsOf(state);
  return (
    <form action={action} className="grid gap-3 pt-3 sm:grid-cols-[1fr_1.5fr_1fr_auto] sm:items-end">
      <div>
        <label htmlFor={`wn-${watch.id}`} className={label}>
          Name
        </label>
        <input id={`wn-${watch.id}`} name="name" defaultValue={f.name ?? watch.name} className={inputClass} />
      </div>
      <div>
        <label htmlFor={`wk-${watch.id}`} className={label}>
          Roles
        </label>
        <input
          id={`wk-${watch.id}`}
          name="keywords"
          defaultValue={f.keywords ?? watch.keywords}
          placeholder="Your search roles"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`wl-${watch.id}`} className={label}>
          Location
        </label>
        <input id={`wl-${watch.id}`} name="location" defaultValue={f.location ?? watch.location} placeholder="Anywhere" className={inputClass} />
      </div>
      <button type="submit" disabled={pending} className={buttonClass.secondary}>
        {pending ? "Saving…" : "Save"}
      </button>
      <div className="sm:col-span-4">
        <Result state={state} />
      </div>
    </form>
  );
}
