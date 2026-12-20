"use client";

import { X } from "lucide-react";
import { useActionState, useOptimistic, useState, useTransition, type ReactNode } from "react";

import { hideCompanyByName, setPreference, unhideCompany } from "@/app/feature-actions";
import type { ActionResult, Preferences } from "@/lib/types";

import { Card, buttonClass, iconButtonClass, inputClass } from "./ui";

/** An on/off switch that saves straight away. */
export function Toggle({
  id,
  on,
  onChange,
  title,
  children,
}: {
  id: string;
  on: boolean;
  onChange: (on: boolean) => Promise<ActionResult>;
  title: string;
  children: ReactNode;
}) {
  const [shown, setShown] = useOptimistic(on);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
          {title}
        </label>
        <p id={`${id}-help`} className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">
          {children}
        </p>
        {error && (
          <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={shown}
        aria-describedby={`${id}-help`}
        disabled={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            setShown(!shown);
            const res = await onChange(!shown);
            if (!res.ok) setError(res.error);
          });
        }}
        className={`press relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:cursor-wait ${
          shown ? "bg-neutral-900 dark:bg-neutral-100" : "bg-neutral-300 dark:bg-neutral-700"
        }`}
      >
        <span
          className={`inline-block size-5 rounded-full bg-white shadow transition-transform dark:bg-neutral-900 ${shown ? "translate-x-5.5" : "translate-x-0.5"}`}
          aria-hidden
        />
      </button>
    </div>
  );
}

/** The daily email, staffing agencies and hidden companies. */
export function BoardSettings({ prefs }: { prefs: Preferences }) {
  const [state, action, pending] = useActionState(hideCompanyByName, null);
  const [removing, startRemove] = useTransition();
  const [hidden, removeHidden] = useOptimistic(prefs.hidden_companies, (list, id: number) => list.filter((h) => h.id !== id));
  const f = state && !state.ok ? (state.fields ?? {}) : {};
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="anim-rise divide-y divide-neutral-200/80 py-1 dark:divide-neutral-800">
        <Toggle id="pref-digest" on={prefs.digest_email} onChange={(on) => setPreference("digest_email", on)} title="Daily email of new matches">
          Around 8am, your best new jobs since the last email, best matches first. Only sent when there&apos;s something new.
        </Toggle>
        <Toggle
          id="pref-checkin"
          on={prefs.checkin_email}
          onChange={(on) => setPreference("checkin_email", on)}
          title="“Did they reply?” emails"
        >
          Five days after you apply, one email asks whether you heard back. Your answer updates the job and its follow-up
          reminders.
        </Toggle>
        <Toggle id="pref-staffing" on={prefs.hide_staffing} onChange={(on) => setPreference("hide_staffing", on)} title="Hide staffing agencies">
          Leave jobs posted by recruiting agencies and job resellers off your board. Ones you&apos;ve saved or applied to stay.
        </Toggle>
      </Card>
      <Card className="anim-rise space-y-3">
        <div>
          <h3 className="text-sm font-medium text-neutral-900 dark:text-neutral-100">Hidden companies</h3>
          <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">
            Their new jobs stay off your board and your daily email. Hide one from a job card, or add it here.
          </p>
        </div>
        <form action={action} className="flex gap-2" key={JSON.stringify(f)}>
          <label htmlFor="hide-name" className="sr-only">
            Company to hide
          </label>
          <input id="hide-name" name="name" required maxLength={200} defaultValue={f.name} placeholder="Company name" className={inputClass} />
          <button type="submit" disabled={pending} className={`${buttonClass.secondary} h-11 shrink-0`}>
            {pending ? "Hiding…" : "Hide"}
          </button>
        </form>
        {state && (
          <p role={state.ok ? "status" : "alert"} className={`text-xs ${state.ok ? "text-neutral-500" : "text-red-600 dark:text-red-400"}`}>
            {state.ok ? state.message : state.error}
          </p>
        )}
        {hidden.length === 0 ? (
          <p className="text-sm text-neutral-500">No hidden companies.</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {hidden.map((h) => (
              <li
                key={h.id}
                className="inline-flex items-center gap-1 rounded-full bg-neutral-100 py-0.5 pr-0.5 pl-3 text-sm text-neutral-800 ring-1 ring-neutral-900/5 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/5"
              >
                {h.name}
                <button
                  type="button"
                  disabled={removing}
                  onClick={() =>
                    startRemove(async () => {
                      removeHidden(h.id);
                      await unhideCompany(h.id);
                    })
                  }
                  className={`${iconButtonClass} size-6`}
                  aria-label={`Show ${h.name} again`}
                  title={`Show ${h.name} again`}
                >
                  <X className="size-3.5" strokeWidth={2} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
