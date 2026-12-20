"use client";

import { useActionState, useState } from "react";

import { createEssay } from "@/app/college-doc-actions";
import { ESSAY_KINDS } from "@/lib/college";
import type { ActionResult } from "@/lib/types";

import { buttonClass, inputClass } from "../ui";

const label = "mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

/** Starts a new essay: what kind, and for which program. */
export function NewEssayForm({ programs, programId }: { programs: { id: number; name: string }[]; programId?: number }) {
  const [state, action, pending] = useActionState(createEssay, null);
  const f: Record<string, string> = state && !state.ok ? ((state as Extract<ActionResult, { ok: false }>).fields ?? {}) : {};
  const [kind, setKind] = useState(f.kind || "sop");
  return (
    <form action={action} key={JSON.stringify(f)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="essay_kind" className={label}>
            Document
          </label>
          <select id="essay_kind" name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={inputClass}>
            {ESSAY_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-neutral-500">{ESSAY_KINDS.find((k) => k.value === kind)?.hint}</p>
        </div>
        <div>
          <label htmlFor="essay_program" className={label}>
            For
          </label>
          <select id="essay_program" name="program_id" defaultValue={f.program_id || (programId ? String(programId) : "")} className={inputClass}>
            <option value="">No program yet (a general draft)</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem_10rem]">
        <div>
          <label htmlFor="essay_title" className={label}>
            Title <span className="font-normal text-neutral-500">(optional)</span>
          </label>
          <input id="essay_title" name="title" maxLength={200} defaultValue={f.title} placeholder="SOP for TU Munich" className={inputClass} />
        </div>
        <div>
          <label htmlFor="essay_limit" className={label}>
            Word limit
          </label>
          <input id="essay_limit" name="word_limit" type="number" min={0} max={5000} defaultValue={f.word_limit} placeholder="None" className={inputClass} />
        </div>
        <div>
          <label htmlFor="essay_language" className={label}>
            Language
          </label>
          <select id="essay_language" name="language" defaultValue={f.language || "en"} className={inputClass}>
            <option value="en">English</option>
            <option value="de">German</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Starting…" : "Start writing"}
        </button>
        {state && !state.ok && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
