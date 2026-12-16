"use client";

import { useActionState } from "react";

import { addSearchQuery, addWorkdayCompany } from "@/app/actions";
import type { ActionResult } from "@/lib/types";

import { inputClass } from "./ui";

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

/**
 * Values to show after a submit. React resets forms after an action; on
 * failure the action returns what was submitted so nothing is lost.
 */
function submitted(state: ActionResult | null): Record<string, string> {
  return state && !state.ok ? (state.fields ?? {}) : {};
}

const label = "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1";
const submit =
  "h-10 rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-60 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200";

export function SearchQueryForm() {
  const [state, action, pending] = useActionState(addSearchQuery, null);
  const f = submitted(state);
  // Re-mount so selects show `f` too (React resets them to their first value).
  return (
    <form key={JSON.stringify(f)} action={action} className="space-y-3">
      <div>
        <label htmlFor="query" className={label}>
          Search (job title and location)
        </label>
        <input
          id="query"
          name="query"
          required
          defaultValue={f.query}
          placeholder="growth engineer in new york"
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label htmlFor="date_posted" className={label}>
            Posted within
          </label>
          <select id="date_posted" name="date_posted" defaultValue={f.date_posted ?? "3days"} className={inputClass}>
            <option value="today">Today</option>
            <option value="3days">3 days</option>
            <option value="week">A week</option>
            <option value="month">A month</option>
            <option value="all">Any time</option>
          </select>
        </div>
        <div>
          <label htmlFor="country" className={label}>
            Country
          </label>
          <input id="country" name="country" defaultValue={f.country ?? "us"} maxLength={2} className={inputClass} />
        </div>
        <div>
          <label htmlFor="num_pages" className={label}>
            Pages (10 jobs each)
          </label>
          <input id="num_pages" name="num_pages" type="number" min={1} max={20} defaultValue={f.num_pages ?? 1} className={inputClass} />
        </div>
        <label className="flex items-end gap-2 pb-2.5 text-sm">
          <input type="checkbox" name="remote_only" defaultChecked={f.remote_only === "on"} className="size-4 accent-emerald-600" />
          Remote only
        </label>
      </div>
      <p className="text-xs text-neutral-500">Each page uses one JSearch credit per daily run.</p>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={submit}>
          {pending ? "Adding…" : "Add search"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

export function WorkdayCompanyForm() {
  const [state, action, pending] = useActionState(addWorkdayCompany, null);
  const f = submitted(state);
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="name" className={label}>
            Company
          </label>
          <input id="name" name="name" required defaultValue={f.name} placeholder="NVIDIA" className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="careers_url" className={label}>
            Workday careers page
          </label>
          <input
            id="careers_url"
            name="careers_url"
            type="url"
            required
            defaultValue={f.careers_url}
            placeholder="https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite"
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="search_text" className={label}>
          Keywords (optional)
        </label>
        <input
          id="search_text"
          name="search_text"
          defaultValue={f.search_text}
          placeholder="growth"
          className={inputClass}
        />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={submit}>
          {pending ? "Adding…" : "Add company"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}
