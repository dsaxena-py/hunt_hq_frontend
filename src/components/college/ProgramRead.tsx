"use client";

import { Check, Plus, X } from "lucide-react";
import { useActionState, useOptimistic, useState, useTransition } from "react";

import { addProgramFromLink, confirmProgramDetails, saveProgramChecklist } from "@/app/college-actions";
import { deadlineLabel, levelLabel } from "@/lib/college";
import type { ActionResult, ChecklistItem, CollegeProgram } from "@/lib/types";

import { buttonClass, iconButtonClass, inputClass } from "../ui";

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}>
      {state.ok ? state.message : state.error}
    </p>
  );
}

/**
 * The student picks what to keep from the page: its program name, level
 * and one of its dated deadlines. Confirming builds the checklist.
 */
export function ConfirmDetailsForm({ program }: { program: CollegeProgram }) {
  const [state, action, pending] = useActionState(confirmProgramDetails.bind(null, program.id), null);
  const d = program.details;
  const name = d.program?.value ?? "";
  const level = d.level ?? "";
  const dated = (d.deadlines ?? []).filter((x) => x.date);
  const upcoming = dated.find((x) => x.date >= new Date().toISOString().slice(0, 10));
  // The program's deadline may already be one of the page's dates.
  const listed = dated.some((x) => x.date === program.deadline);
  const defaultDeadline = listed ? program.deadline : program.deadline ? "keep" : (upcoming?.date ?? "keep");
  return (
    <form action={action} key={program.updated_at} className="space-y-4">
      {name && name !== program.program && (
        <label className="flex items-start gap-2.5 text-sm">
          <input type="checkbox" name="program" value={name} defaultChecked className="mt-0.5 size-4 accent-neutral-900 dark:accent-neutral-100" />
          <span>
            Use <strong className="font-medium">{name}</strong> as the program name
            {program.program && <span className="text-neutral-500"> (now “{program.program}”)</span>}
          </span>
        </label>
      )}
      {level && level !== program.level && (
        <label className="flex items-start gap-2.5 text-sm">
          <input type="checkbox" name="level" value={level} defaultChecked className="mt-0.5 size-4 accent-neutral-900 dark:accent-neutral-100" />
          <span>
            Set the level to <strong className="font-medium">{levelLabel(level)}</strong>
          </span>
        </label>
      )}
      {dated.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="mb-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300">Deadline to track</legend>
          {dated.map((x) => (
            <label key={`${x.label}${x.date}`} className="flex items-start gap-2.5 text-sm">
              <input type="radio" name="deadline" value={x.date} defaultChecked={defaultDeadline === x.date} className="mt-0.5 size-4 accent-neutral-900 dark:accent-neutral-100" />
              <span>
                <strong className="font-medium">{deadlineLabel(x.date)}</strong>
                {x.label && <span className="text-neutral-500"> · {x.label}</span>}
              </span>
            </label>
          ))}
          {!listed && (
            <label className="flex items-start gap-2.5 text-sm">
              <input type="radio" name="deadline" value="keep" defaultChecked={defaultDeadline === "keep"} className="mt-0.5 size-4 accent-neutral-900 dark:accent-neutral-100" />
              <span>{program.deadline ? <>Keep {deadlineLabel(program.deadline)}</> : "Don't set a deadline yet"}</span>
            </label>
          )}
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          <Check className="size-4" aria-hidden />
          {pending ? "Confirming…" : program.confirmed_at ? "Confirm again" : "Looks right: build my checklist"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

type Item = Pick<ChecklistItem, "key" | "label" | "done" | "source">;

/** What the application needs: tick, add and remove items. Every change saves. */
export function Checklist({ programId, items }: { programId: number; items: ChecklistItem[] }) {
  const [shown, setShown] = useOptimistic<Item[]>(items);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const save = (next: Item[]) => {
    setError(null);
    start(async () => {
      setShown(next);
      const res = await saveProgramChecklist(programId, next);
      if (!res.ok) setError(res.error);
    });
  };
  const done = shown.filter((i) => i.done).length;
  return (
    <div className="space-y-4">
      {shown.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-sm text-neutral-600 dark:text-neutral-400" aria-live="polite">
            {done} of {shown.length} done
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800" aria-hidden>
            <div className="h-full rounded-full bg-emerald-600 transition-[width] duration-500 dark:bg-emerald-500" style={{ width: `${(done / shown.length) * 100}%` }} />
          </div>
        </div>
      )}
      <ul className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
        {shown.map((item, n) => (
          <li key={item.key || `new-${n}`} className="flex items-center gap-3 py-2.5">
            <input
              type="checkbox"
              id={`check-${n}`}
              checked={item.done}
              onChange={() => save(shown.map((x, i) => (i === n ? { ...x, done: !x.done } : x)))}
              className="size-4 shrink-0 accent-neutral-900 dark:accent-neutral-100"
            />
            <label htmlFor={`check-${n}`} className={`min-w-0 flex-1 text-sm ${item.done ? "text-neutral-500 line-through" : ""}`}>
              {item.label}
              {item.source === "page" && <span className="ml-2 text-xs text-neutral-500 no-underline">from the page</span>}
            </label>
            <button
              type="button"
              onClick={() => save(shown.filter((_, i) => i !== n))}
              className={`${iconButtonClass} size-8`}
              aria-label={`Remove “${item.label}”`}
              title="Remove"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const label = draft.trim();
          if (!label) return;
          setDraft("");
          save([...shown, { key: "", label, done: false, source: "you" }]);
        }}
        className="flex gap-2"
      >
        <label htmlFor="check-new" className="sr-only">
          Add an item
        </label>
        <input id="check-new" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={200} placeholder="Add something to do, like “Ask Prof. Rao for a letter”" className={inputClass} />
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

/** Adds a program by pasting its page's link. */
export function LinkProgramForm({ canRead = true }: { canRead?: boolean }) {
  const [state, action, pending] = useActionState(addProgramFromLink, null);
  const f = state && !state.ok ? (state.fields ?? {}) : {};
  return (
    <form action={action} key={JSON.stringify(f)} className="space-y-2">
      <label htmlFor="from-link" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
        Program page link
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="from-link"
          name="link"
          required
          inputMode="url"
          autoComplete="url"
          maxLength={500}
          defaultValue={f.link}
          placeholder="https://www.university.edu/graduate/computer-science"
          className={`${inputClass} min-w-64 flex-1`}
        />
        <button type="submit" disabled={pending} className={`${buttonClass.primary} h-11 shrink-0`}>
          {pending ? "Adding…" : "Add program"}
        </button>
      </div>
      <p className="text-xs text-neutral-500">
        We find the university from the link{canRead ? ", then you can have Claude read the page for its deadlines, fees and requirements" : ""}.
      </p>
      <Result state={state} />
    </form>
  );
}
