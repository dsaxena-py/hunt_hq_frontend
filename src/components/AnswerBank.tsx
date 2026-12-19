"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useActionState, useState, useTransition } from "react";

import { addBankAnswer, deleteBankAnswer, editBankAnswer } from "@/app/feature-actions";
import type { ActionResult, SavedAnswer } from "@/lib/types";

import { Badge, buttonClass, iconButtonClass, inputClass, textareaClass } from "./ui";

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

/** Questions most forms ask that the profile doesn't cover. */
export const commonQuestions = [
  "Why do you want to work here?",
  "How did you hear about this position?",
  "What are your salary expectations?",
  "When can you start?",
  "Are you willing to relocate?",
  "Tell us about a project you're proud of.",
];

/** Adds an answer; the suggestions fill the question box. */
export function AddAnswer({ full }: { full: boolean }) {
  const [question, setQuestion] = useState("");
  const [state, action, pending] = useActionState(async (prev: ActionResult | null, fd: FormData) => {
    const res = await addBankAnswer(prev, fd);
    if (res.ok) setQuestion("");
    return res;
  }, null);
  const f = fieldsOf(state);
  return (
    <form action={action} className="space-y-3">
      <div>
        <label htmlFor="bank-question" className={label}>
          Question
        </label>
        <input
          id="bank-question"
          name="question"
          required
          maxLength={500}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Why do you want to work here?"
          className={inputClass}
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {commonQuestions.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuestion(q)}
              className="press rounded-full border border-neutral-200 px-2.5 py-1 text-xs text-neutral-600 hover:bg-neutral-900/5 dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-white/5"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="bank-answer" className={label}>
          Your answer
        </label>
        <textarea id="bank-answer" name="answer" required maxLength={5000} defaultValue={f.answer} className={textareaClass} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending || full} className={buttonClass.primary}>
          {pending ? "Saving…" : "Save answer"}
        </button>
        {full && <p className="text-sm text-neutral-500">Your answer bank is full. Remove one to add another.</p>}
        <Result state={state} />
      </div>
    </form>
  );
}

/** One saved answer, with edit and remove. */
export function AnswerRow({ answer }: { answer: SavedAnswer }) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await editBankAnswer(answer.id, prev, fd);
      if (res.ok) setEditing(false);
      return res;
    },
    null,
  );
  const [removing, startRemove] = useTransition();
  const [error, setError] = useState("");

  if (editing) {
    const f = fieldsOf(state);
    return (
      <form action={action} className="space-y-3">
        <input
          name="question"
          aria-label="Question"
          required
          maxLength={500}
          defaultValue={f.question ?? answer.question}
          className={inputClass}
        />
        <textarea
          name="answer"
          aria-label="Answer"
          required
          maxLength={5000}
          defaultValue={f.answer ?? answer.answer}
          className={textareaClass}
        />
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={pending} className={buttonClass.primary}>
            {pending ? "Saving…" : "Save"}
          </button>
          <button type="button" onClick={() => setEditing(false)} className={buttonClass.ghost}>
            Cancel
          </button>
          <Result state={state} />
        </div>
      </form>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-neutral-900 dark:text-neutral-100">{answer.question}</p>
        <p className="mt-1 text-sm whitespace-pre-line text-neutral-600 dark:text-neutral-400">{answer.answer}</p>
        {answer.uses > 0 && (
          <div className="mt-2">
            <Badge tone="green">
              Used in {answer.uses} application{answer.uses === 1 ? "" : "s"}
            </Badge>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
      <button type="button" onClick={() => setEditing(true)} className={iconButtonClass} title="Edit">
        <Pencil className="size-4" strokeWidth={1.8} aria-hidden />
        <span className="sr-only">Edit</span>
      </button>
      <button
        type="button"
        disabled={removing}
        onClick={() => {
          if (!confirm("Remove this answer from your answer bank?")) return;
          startRemove(async () => {
            const res = await deleteBankAnswer(answer.id);
            setError(res.ok ? "" : res.error);
          });
        }}
        className={iconButtonClass}
        title="Remove"
      >
        <Trash2 className="size-4" strokeWidth={1.8} aria-hidden />
        <span className="sr-only">Remove</span>
      </button>
    </div>
  );
}
