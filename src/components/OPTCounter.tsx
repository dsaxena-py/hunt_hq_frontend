"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";

import { deleteOPTPlan, saveOPTPlan } from "@/app/feature-actions";
import { formatPlainDate } from "@/lib/format";
import type { ActionResult, OPTJob, OPTKind, OPTPlan, OPTResult } from "@/lib/types";

import { Card, buttonClass, iconButtonClass, inputClass } from "./ui";

const label = "mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400";

/** Where the user stands: days left, a meter, and what happens next. */
export function OPTStanding({ result, plan }: { result: OPTResult; plan: OPTPlan }) {
  const share = Math.min(1, result.used / result.allowed);
  const tone = result.over ? "bg-red-500" : result.left <= 30 ? "bg-amber-500" : "bg-emerald-500";
  let status: string;
  if (!result.started) status = `Your OPT starts ${formatPlainDate(plan.start_date)}. Days count from then.`;
  else if (result.ended) status = `This authorization ended ${formatPlainDate(plan.end_date)}.`;
  else if (result.over) status = "You've passed the limit. Talk to your DSO right away.";
  else if (result.employed) status = "You're employed, so days aren't being counted right now.";
  else if (result.last_day)
    status =
      result.last_day === plan.end_date
        ? `Unemployed now. You have enough days to reach the end of your authorization on ${formatPlainDate(plan.end_date)}.`
        : `Unemployed now. If that doesn't change, ${formatPlainDate(result.last_day)} is your last day within the limit.`;
  else status = "";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">Unemployment days left</p>
          <p className="font-display text-6xl leading-none text-neutral-900 tabular-nums dark:text-neutral-50">{result.left}</p>
        </div>
        <p className="text-sm text-neutral-600 tabular-nums dark:text-neutral-400">
          {result.used} of {result.allowed} used
          {!result.ended && result.started && ` · ${result.days_to_end} days of OPT left`}
        </p>
      </div>
      <div
        role="meter"
        aria-label="Unemployment days used"
        aria-valuemin={0}
        aria-valuemax={result.allowed}
        aria-valuenow={Math.min(result.used, result.allowed)}
        className="h-2.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"
      >
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${share * 100}%` }} />
      </div>
      {status && (
        <p
          className={`text-sm ${result.over ? "text-red-700 dark:text-red-400" : "text-neutral-700 dark:text-neutral-300"}`}
          role={result.over ? "alert" : undefined}
        >
          {status}
        </p>
      )}
    </div>
  );
}

const emptyJob = (): OPTJob => ({ employer: "", start: "", end: "" });

/** The OPT details form: kind, dates and work periods. */
export function OPTForm({ plan }: { plan: OPTPlan | null }) {
  const [kind, setKind] = useState<OPTKind>(plan?.kind ?? "opt");
  const [start, setStart] = useState(plan?.start_date ?? "");
  const [end, setEnd] = useState(plan?.end_date ?? "");
  const [jobs, setJobs] = useState<OPTJob[]>(plan?.jobs ?? []);
  const [pending, startSave] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const setJob = (i: number, patch: Partial<OPTJob>) => setJobs((js) => js.map((j, k) => (k === i ? { ...j, ...patch } : j)));

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        startSave(async () => setResult(await saveOPTPlan({ kind, start_date: start, end_date: end, jobs })));
      }}
    >
      <fieldset>
        <legend className={label}>Your OPT</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ["opt", "Post-completion OPT", "90 days of unemployment allowed"],
              ["stem", "STEM OPT extension", "150 days in total, counting your first year"],
            ] as const
          ).map(([value, title, hint]) => (
            <label
              key={value}
              className="flex cursor-pointer gap-3 rounded-xl border border-neutral-200 p-3 has-checked:border-neutral-900 dark:border-neutral-700 dark:has-checked:border-neutral-100"
            >
              <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => setKind(value)} className="mt-1 accent-neutral-900 dark:scheme-dark dark:accent-neutral-100" />
              <span>
                <span className="block text-sm font-medium">{title}</span>
                <span className="block text-xs text-neutral-500">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="opt-start" className={label}>
            OPT start date (on your first EAD card)
          </label>
          <input id="opt-start" type="date" required value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="opt-end" className={label}>
            {kind === "stem" ? "STEM OPT end date (on your STEM EAD)" : "OPT end date (on your EAD card)"}
          </label>
          <input id="opt-end" type="date" required value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className={label}>Work that counts as employment</legend>
        <p className="text-xs text-neutral-500">
          Jobs, internships or volunteering related to your degree, at least 20 hours a week. For STEM OPT, only paid work
          at an E-Verify employer counts.
        </p>
        {jobs.map((j, i) => (
          <div key={i} className="grid items-end gap-2 rounded-xl border border-neutral-200 p-3 sm:grid-cols-[1fr_10rem_10rem_auto] dark:border-neutral-800">
            <div>
              <label htmlFor={`job-${i}-employer`} className={label}>
                Employer
              </label>
              <input
                id={`job-${i}-employer`}
                value={j.employer}
                maxLength={120}
                onChange={(e) => setJob(i, { employer: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={`job-${i}-start`} className={label}>
                Started
              </label>
              <input id={`job-${i}-start`} type="date" required value={j.start} onChange={(e) => setJob(i, { start: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label htmlFor={`job-${i}-end`} className={label}>
                Ended (empty if current)
              </label>
              <input id={`job-${i}-end`} type="date" value={j.end} onChange={(e) => setJob(i, { end: e.target.value })} className={inputClass} />
            </div>
            <button type="button" onClick={() => setJobs((js) => js.filter((_, k) => k !== i))} className={iconButtonClass} title="Remove">
              <Trash2 className="size-4" strokeWidth={1.8} aria-hidden />
              <span className="sr-only">Remove work period</span>
            </button>
          </div>
        ))}
        {jobs.length < 30 && (
          <button type="button" onClick={() => setJobs((js) => [...js, emptyJob()])} className={buttonClass.ghost}>
            <Plus className="size-4" aria-hidden />
            Add a work period
          </button>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Saving…" : "Save and count"}
        </button>
        {plan && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (confirm("Remove your OPT dates and work periods from Hunt HQ?")) startSave(async () => setResult(await deleteOPTPlan()));
            }}
            className={buttonClass.ghost}
          >
            Remove my OPT details
          </button>
        )}
        {result && !result.ok && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {result.error}
          </p>
        )}
        {result?.ok && result.message && (
          <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
            {result.message}
          </p>
        )}
      </div>
    </form>
  );
}

/** The counter on the Visa page. */
export function OPTCounter({ plan, result }: { plan: OPTPlan | null; result: OPTResult | null }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
      <Card className="anim-rise">
        {plan && result ? (
          <OPTStanding plan={plan} result={result} />
        ) : (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Add your OPT dates and the work you&apos;ve done, and we&apos;ll count your unemployment days every day.
          </p>
        )}
      </Card>
      <Card className="anim-rise">
        <OPTForm key={plan?.updated_at ?? "new"} plan={plan} />
      </Card>
    </div>
  );
}
