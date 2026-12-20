"use client";

import { X } from "lucide-react";
import { useActionState, useOptimistic, useTransition } from "react";

import { addLetter, addRecommender, removeLetter, updateLetter, updateRecommender } from "@/app/college-doc-actions";
import { LETTER_STATUSES, RELATIONS } from "@/lib/college";
import type { ActionResult, LetterRequest, LetterStatus, Recommender } from "@/lib/types";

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

function RecommenderFields({ v, prefix }: { v: Partial<Record<string, string>>; prefix: string }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${prefix}name`} className={label}>
            Name
          </label>
          <input id={`${prefix}name`} name="name" required maxLength={200} defaultValue={v.name} placeholder="Dr. Meera Iyer" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${prefix}email`} className={label}>
            Email
          </label>
          <input id={`${prefix}email`} name="email" type="email" maxLength={254} defaultValue={v.email} className={inputClass} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${prefix}title`} className={label}>
            Their title
          </label>
          <input id={`${prefix}title`} name="title" maxLength={200} defaultValue={v.title} placeholder="Associate Professor" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${prefix}organization`} className={label}>
            Where
          </label>
          <input id={`${prefix}organization`} name="organization" maxLength={200} defaultValue={v.organization} placeholder="IIT Madras" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${prefix}relation`} className={label}>
            How you know them
          </label>
          <select id={`${prefix}relation`} name="relation" defaultValue={v.relation ?? ""} className={inputClass}>
            <option value="">Not set</option>
            {RELATIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor={`${prefix}notes`} className={label}>
          Notes
        </label>
        <textarea id={`${prefix}notes`} name="notes" maxLength={5000} defaultValue={v.notes} placeholder="Courses or projects with them, what they could speak to…" className={`${textareaClass} min-h-20`} />
      </div>
    </>
  );
}

export function AddRecommenderForm() {
  const [state, action, pending] = useActionState(addRecommender, null);
  const f = state && !state.ok ? (state.fields ?? {}) : {};
  return (
    <form action={action} key={state?.ok ? state.message : JSON.stringify(f)} className="space-y-4">
      <RecommenderFields v={f} prefix="new_" />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Adding…" : "Add recommender"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

export function EditRecommenderForm({ r }: { r: Recommender }) {
  const [state, action, pending] = useActionState(updateRecommender.bind(null, r.id), null);
  const f = state && !state.ok ? (state.fields ?? {}) : {};
  return (
    <form action={action} key={JSON.stringify(f)} className="space-y-4">
      <RecommenderFields v={{ name: r.name, email: r.email, title: r.title, organization: r.organization, relation: r.relation, notes: r.notes, ...f }} prefix={`r${r.id}_`} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.secondary}>
          {pending ? "Saving…" : "Save"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

/** A letter's status and due date, saved as they change. */
export function LetterRow({ letter }: { letter: LetterRequest }) {
  const [shown, setShown] = useOptimistic(letter);
  const [pending, start] = useTransition();
  const save = (body: { status?: LetterStatus; due?: string }) =>
    start(async () => {
      setShown({ ...shown, ...body });
      await updateLetter(letter.id, body);
    });
  const name = [letter.university, letter.program].filter(Boolean).join(" · ");
  return (
    <li className="grid items-center gap-2 py-3 sm:grid-cols-[1fr_9rem_10rem_auto]">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{name}</p>
        {letter.deadline && !letter.due && <p className="text-xs text-neutral-500">Program deadline {letter.deadline}</p>}
      </div>
      <label className="sr-only" htmlFor={`ls-${letter.id}`}>
        Status of the letter for {name}
      </label>
      <select id={`ls-${letter.id}`} value={shown.status} disabled={pending} onChange={(e) => save({ status: e.target.value as LetterStatus })} className={`${inputClass} h-9`}>
        {LETTER_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor={`ld-${letter.id}`}>
        Letter due date for {name}
      </label>
      <input
        id={`ld-${letter.id}`}
        type="date"
        defaultValue={letter.due || letter.deadline}
        onBlur={(e) => e.target.value !== (letter.due || letter.deadline) && save({ due: e.target.value })}
        title="When the letter is due"
        className={`${inputClass} h-9`}
      />
      <button
        type="button"
        onClick={() => start(async () => void (await removeLetter(letter.id)))}
        className={iconButtonClass}
        aria-label={`Remove the letter for ${name}`}
        title="Remove"
      >
        <X className="size-4" aria-hidden />
      </button>
    </li>
  );
}

export function AddLetterForm({ recommenderId, programs }: { recommenderId: number; programs: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(addLetter.bind(null, recommenderId), null);
  if (programs.length === 0) return null;
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <label htmlFor={`al-${recommenderId}`} className="sr-only">
        Program
      </label>
      <select id={`al-${recommenderId}`} name="program_id" required defaultValue="" className={`${inputClass} h-10 max-w-sm flex-1`}>
        <option value="" disabled>
          Add a program…
        </option>
        {programs.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <button type="submit" disabled={pending} className={buttonClass.secondary}>
        {pending ? "Adding…" : "Add"}
      </button>
      <Result state={state} />
    </form>
  );
}
