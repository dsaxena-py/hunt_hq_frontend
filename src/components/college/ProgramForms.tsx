"use client";

import { useActionState } from "react";

import { addOwnProgram, updateProgram } from "@/app/college-actions";
import { COLLEGE_COUNTRIES, PROGRAM_STATUSES, TARGET_LEVELS } from "@/lib/college";
import type { ActionResult, CollegeProgram } from "@/lib/types";

import { buttonClass, inputClass, textareaClass } from "../ui";

const label = "mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

const fieldsOf = (s: ActionResult | null) => (s && !s.ok ? (s.fields ?? {}) : {});

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}>
      {state.ok ? state.message : state.error}
    </p>
  );
}

/** Program name, level, page and deadline: shared by both forms. */
function ProgramFields({ v, idPrefix }: { v: Record<string, string>; idPrefix: string }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
          <label htmlFor={`${idPrefix}program`} className={label}>
            Program
          </label>
          <input id={`${idPrefix}program`} name="program" defaultValue={v.program} maxLength={200} placeholder="MS in Computer Science" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}level`} className={label}>
            Level
          </label>
          <select id={`${idPrefix}level`} name="level" defaultValue={v.level ?? ""} className={inputClass}>
            <option value="">Not set</option>
            {TARGET_LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
          <label htmlFor={`${idPrefix}link`} className={label}>
            Program page
          </label>
          <input id={`${idPrefix}link`} name="link" inputMode="url" autoComplete="url" defaultValue={v.link} maxLength={500} placeholder="https://" className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}deadline`} className={label}>
            Deadline
          </label>
          <input id={`${idPrefix}deadline`} name="deadline" type="date" defaultValue={v.deadline} className={inputClass} />
        </div>
      </div>
    </>
  );
}

/** Adds a university that isn't in the directory. */
export function OwnProgramForm({ countries, level, link = "" }: { countries: string[]; level: string; link?: string }) {
  const [state, action, pending] = useActionState(addOwnProgram, null);
  const f = fieldsOf(state);
  const v: Record<string, string> = { level, link, country: countries[0] ?? "", ...f };
  return (
    <form action={action} key={JSON.stringify(f)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
          <label htmlFor="own_university" className={label}>
            University
          </label>
          <input id="own_university" name="university" required maxLength={200} defaultValue={v.university} className={inputClass} />
        </div>
        <div>
          <label htmlFor="own_country" className={label}>
            Country
          </label>
          <select id="own_country" name="country" required defaultValue={v.country} className={inputClass}>
            {COLLEGE_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <ProgramFields v={v} idPrefix="own_" />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Adding…" : "Add to shortlist"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}

/** Edits a shortlisted program. */
export function ProgramEditForm({ program }: { program: CollegeProgram }) {
  const [state, action, pending] = useActionState(updateProgram.bind(null, program.id), null);
  const f = fieldsOf(state);
  const v: Record<string, string> = {
    program: program.program,
    level: program.level,
    link: program.link,
    deadline: program.deadline,
    status: program.status,
    notes: program.notes,
    ...f,
  };
  return (
    <form action={action} key={`${program.updated_at}${JSON.stringify(f)}`} className="space-y-4">
      <ProgramFields v={v} idPrefix="" />
      <div className="max-w-xs">
        <label htmlFor="status" className={label}>
          Status
        </label>
        <select id="status" name="status" defaultValue={v.status} className={inputClass}>
          {PROGRAM_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}: {s.hint.toLowerCase()}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="notes" className={label}>
          Notes
        </label>
        <textarea id="notes" name="notes" defaultValue={v.notes} maxLength={5000} placeholder="Requirements, contacts, what you liked…" className={textareaClass} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Saving…" : "Save"}
        </button>
        <Result state={state} />
      </div>
    </form>
  );
}
