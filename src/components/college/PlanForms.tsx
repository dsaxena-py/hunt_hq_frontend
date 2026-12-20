"use client";

import { ExternalLink, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useOptimistic, useState, useTransition } from "react";

import { addScholarship, saveProgramCosts, saveVisaSteps, setScholarshipStatus, updateScholarship } from "@/app/college-plan-actions";
import { CURRENCIES, SCHOLARSHIP_STATUSES } from "@/lib/college";
import type { ActionResult, ChecklistItem, CollegeProgram, Scholarship, ScholarshipStatus, VisaGuide } from "@/lib/types";

import { buttonClass, iconButtonClass, inputClass, textareaClass } from "../ui";

const label = "mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

function Result({ state }: { state: ActionResult | null }) {
  if (!state || (state.ok && !state.message)) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}>
      {state.ok ? state.message : state.error}
    </p>
  );
}

/**
 * One country's visa steps: tick them off, add your own. The guide's steps
 * always stay (only your own items can be removed); each has a line of detail.
 */
export function VisaSteps({ guide, items }: { guide: VisaGuide; items: ChecklistItem[] }) {
  const [shown, setShown] = useOptimistic<ChecklistItem[]>(items);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const c = guide.country.toLowerCase();
  const save = (next: ChecklistItem[]) => {
    setError(null);
    start(async () => {
      setShown(next);
      const res = await saveVisaSteps(guide.country, next);
      if (!res.ok) setError(res.error);
    });
  };
  const done = shown.filter((i) => i.done).length;
  const detail = (key: string) => guide.steps.find((s) => s.key === key)?.detail;
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-sm text-neutral-600 dark:text-neutral-400" aria-live="polite">
          {done} of {shown.length} done
        </p>
        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800" aria-hidden>
          <div className="h-full rounded-full bg-emerald-600 transition-[width] duration-500 dark:bg-emerald-500" style={{ width: `${shown.length ? (done / shown.length) * 100 : 0}%` }} />
        </div>
      </div>
      <ol className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
        {shown.map((item, n) => {
          const id = `visa-${c}-${n}`;
          const more = item.source === "standard" ? detail(item.key) : undefined;
          return (
            <li key={item.key || `new-${n}`} className="flex items-start gap-3 py-3">
              <input
                type="checkbox"
                id={id}
                checked={item.done}
                aria-describedby={more ? `${id}-d` : undefined}
                onChange={() => save(shown.map((x, i) => (i === n ? { ...x, done: !x.done } : x)))}
                className="mt-0.5 size-4 shrink-0 accent-neutral-900 dark:accent-neutral-100"
              />
              <div className="min-w-0 flex-1">
                <label htmlFor={id} className={`text-sm font-medium ${item.done ? "text-neutral-500 line-through" : ""}`}>
                  {item.label}
                </label>
                {more && (
                  <p id={`${id}-d`} className="mt-0.5 text-sm text-neutral-500">
                    {more}
                  </p>
                )}
              </div>
              {item.source === "you" && (
                <button
                  type="button"
                  onClick={() => save(shown.filter((_, i) => i !== n))}
                  className={`${iconButtonClass} size-8`}
                  aria-label={`Remove “${item.label}”`}
                  title="Remove"
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </li>
          );
        })}
      </ol>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const text = draft.trim();
          if (!text) return;
          setDraft("");
          save([...shown, { key: "", label: text, done: false, source: "you" }]);
        }}
        className="flex gap-2"
      >
        <label htmlFor={`visa-${c}-new`} className="sr-only">
          Add your own step
        </label>
        <input
          id={`visa-${c}-new`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={200}
          placeholder="Add your own, like “Book flights”"
          className={inputClass}
        />
        <button type="submit" disabled={pending || !draft.trim()} className={`${buttonClass.secondary} h-11 shrink-0`}>
          <Plus className="size-4" aria-hidden />
          Add
        </button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/** The official pages, opened in a new tab. */
export function OfficialLinks({ guide }: { guide: VisaGuide }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {guide.links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target="_blank" rel="noopener noreferrer" className={`${buttonClass.secondary} h-9 text-sm`}>
            {l.label}
            <ExternalLink className="size-3.5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

type Programs = { id: number; name: string }[];

function ScholarshipFields({ v, prefix, programs }: { v: Partial<Record<string, string>>; prefix: string; programs: Programs }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${prefix}name`} className={label}>
            Name
          </label>
          <input id={`${prefix}name`} name="name" required maxLength={200} defaultValue={v.name} placeholder="Chevening Scholarship" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${prefix}provider`} className={label}>
            Who gives it <span className="font-normal text-neutral-500">(optional)</span>
          </label>
          <input id={`${prefix}provider`} name="provider" maxLength={200} defaultValue={v.provider} placeholder="The university, a government, a foundation" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor={`${prefix}link`} className={label}>
          Link <span className="font-normal text-neutral-500">(optional)</span>
        </label>
        <input id={`${prefix}link`} name="link" inputMode="url" maxLength={500} defaultValue={v.link} placeholder="https://" className={inputClass} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem_9rem]">
        <div>
          <label htmlFor={`${prefix}amount`} className={label}>
            Amount <span className="font-normal text-neutral-500">(optional)</span>
          </label>
          <input id={`${prefix}amount`} name="amount" inputMode="numeric" maxLength={14} defaultValue={v.amount} placeholder="10000" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${prefix}currency`} className={label}>
            Currency
          </label>
          <select id={`${prefix}currency`} name="currency" defaultValue={v.currency ?? ""} className={inputClass}>
            <option value="">Choose</option>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${prefix}per`} className={label}>
            Given
          </label>
          <select id={`${prefix}per`} name="per" defaultValue={v.per ?? ""} className={inputClass}>
            <option value="">Not sure</option>
            <option value="year">Each year</option>
            <option value="total">In total</option>
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${prefix}deadline`} className={label}>
            Deadline
          </label>
          <input id={`${prefix}deadline`} name="deadline" type="date" defaultValue={v.deadline} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${prefix}status`} className={label}>
            Status
          </label>
          <select id={`${prefix}status`} name="status" defaultValue={v.status || "researching"} className={inputClass}>
            {SCHOLARSHIP_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${prefix}program_id`} className={label}>
            For a program
          </label>
          <select id={`${prefix}program_id`} name="program_id" defaultValue={v.program_id ?? ""} className={inputClass}>
            <option value="">Not tied to one</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor={`${prefix}notes`} className={label}>
          Notes <span className="font-normal text-neutral-500">(eligibility, what to send)</span>
        </label>
        <textarea id={`${prefix}notes`} name="notes" maxLength={5000} defaultValue={v.notes} className={`${textareaClass} min-h-20`} />
      </div>
    </>
  );
}

export function AddScholarshipForm({ programs, programId }: { programs: Programs; programId?: number }) {
  const [state, action, pending] = useActionState(addScholarship, null);
  const f = state && !state.ok ? (state.fields ?? {}) : programId ? { program_id: String(programId) } : {};
  return (
    <form action={action} key={JSON.stringify(f)} className="space-y-4">
      <ScholarshipFields v={f} prefix="ns-" programs={programs} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Adding…" : "Add scholarship"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

export function EditScholarshipForm({ s, programs }: { s: Scholarship; programs: Programs }) {
  const [state, action, pending] = useActionState(updateScholarship.bind(null, s.id), null);
  const saved = {
    name: s.name,
    provider: s.provider,
    link: s.link,
    amount: s.amount == null ? "" : String(s.amount),
    currency: s.currency,
    per: s.per,
    deadline: s.deadline,
    status: s.status,
    notes: s.notes,
    program_id: s.program_id ? String(s.program_id) : "",
  };
  const f = state && !state.ok ? (state.fields ?? saved) : saved;
  return (
    <form action={action} key={JSON.stringify(f)} className="space-y-4">
      <ScholarshipFields v={f} prefix={`s${s.id}-`} programs={programs} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.secondary}>
          {pending ? "Saving…" : "Save"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

/** Moves a scholarship to another status right away. */
export function ScholarshipStatusSelect({ id, status, name }: { id: number; status: ScholarshipStatus; name: string }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <select
        aria-label={`Status of ${name}`}
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as ScholarshipStatus;
          const before = value;
          setValue(next);
          setError("");
          start(async () => {
            const res = await setScholarshipStatus(id, next);
            if (!res.ok) {
              setValue(before);
              setError(res.error);
            }
          });
        }}
        className="h-8 rounded-full border border-neutral-200 bg-white/80 px-2.5 text-xs font-medium dark:border-neutral-700 dark:bg-neutral-900"
      >
        {SCHOLARSHIP_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      {error && (
        <span role="alert" className="text-xs text-red-700 dark:text-red-400">
          {error}
        </span>
      )}
    </span>
  );
}

/** A program's yearly costs, length and the date to answer the offer by. */
export function ProgramCostsForm({ program, pageTuition }: { program: CollegeProgram; pageTuition?: string }) {
  const [state, action, pending] = useActionState(saveProgramCosts.bind(null, program.id), null);
  const saved = {
    tuition_year: program.tuition_year == null ? "" : String(program.tuition_year),
    living_year: program.living_year == null ? "" : String(program.living_year),
    cost_currency: program.cost_currency,
    duration_months: program.duration_months == null ? "" : String(program.duration_months),
    reply_by: program.reply_by,
  };
  const f = state && !state.ok ? (state.fields ?? saved) : saved;
  const p = `pc${program.id}-`;
  return (
    <form action={action} key={JSON.stringify(f)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${p}tuition`} className={label}>
            Tuition per year
          </label>
          <input id={`${p}tuition`} name="tuition_year" inputMode="numeric" maxLength={14} defaultValue={f.tuition_year} className={inputClass} aria-describedby={pageTuition ? `${p}page` : undefined} />
        </div>
        <div>
          <label htmlFor={`${p}living`} className={label}>
            Living costs per year
          </label>
          <input id={`${p}living`} name="living_year" inputMode="numeric" maxLength={14} defaultValue={f.living_year} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${p}currency`} className={label}>
            Currency
          </label>
          <select id={`${p}currency`} name="cost_currency" defaultValue={f.cost_currency} className={inputClass}>
            <option value="">Choose</option>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      {pageTuition && (
        <p id={`${p}page`} className="text-sm text-neutral-500">
          The program page says: <q>{pageTuition}</q>
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${p}months`} className={label}>
            Length in months
          </label>
          <input id={`${p}months`} name="duration_months" inputMode="numeric" maxLength={3} defaultValue={f.duration_months} placeholder="24" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${p}reply`} className={label}>
            Reply to the offer by
          </label>
          <input id={`${p}reply`} name="reply_by" type="date" defaultValue={f.reply_by} className={inputClass} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.secondary}>
          {pending ? "Saving…" : "Save costs"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

/** Picks which programs to put side by side (the page reads them from ?ids=). */
export function ComparePicker({
  programs,
  chosen,
  max,
}: {
  programs: { id: number; name: string; status: string }[];
  chosen: number[];
  max: number;
}) {
  const router = useRouter();
  const [ids, setIds] = useState(chosen);
  const [pending, start] = useTransition();
  const toggle = (id: number) => setIds((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(() => router.push(ids.length ? `/college/compare?ids=${ids.join(",")}` : "/college/compare"));
      }}
      className="space-y-3"
    >
      <fieldset>
        <legend className="mb-2 text-sm text-neutral-600 dark:text-neutral-400">Choose up to {max} programs.</legend>
        <ul className="grid gap-2 sm:grid-cols-2">
          {programs.map((p) => (
            <li key={p.id}>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-neutral-200/80 px-3 py-2 text-sm has-[:checked]:border-neutral-900 dark:border-neutral-800 dark:has-[:checked]:border-neutral-100">
                <input
                  type="checkbox"
                  checked={ids.includes(p.id)}
                  disabled={!ids.includes(p.id) && ids.length >= max}
                  onChange={() => toggle(p.id)}
                  className="size-4 accent-neutral-900 dark:accent-neutral-100"
                />
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                <span className="text-xs text-neutral-500">{p.status}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <button type="submit" disabled={pending} className={buttonClass.secondary}>
        {pending ? "Loading…" : "Compare these"}
      </button>
    </form>
  );
}
