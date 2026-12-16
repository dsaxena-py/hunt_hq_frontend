"use client";

import { startTransition, useActionState, useState } from "react";

import { saveApplication } from "@/app/apply/actions";
import type { ActionResult, Answer, Application } from "@/lib/types";

import { Badge, Card, inputClass, textareaClass } from "./ui";

const sourceLabel: Record<Answer["source"], string> = {
  profile: "From profile",
  ai: "Drafted by Claude",
  user: "Your answer",
  "": "",
};

function QuestionInput({
  q,
  value,
  onChange,
  invalid,
}: {
  q: Answer;
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
}) {
  const name = `a:${q.id}`;
  const id = `q-${q.id}`;
  const common = { id, name, "aria-invalid": invalid || undefined, className: inputClass };
  switch (q.type) {
    case "textarea":
      return <textarea {...common} className={textareaClass} rows={5} value={value} onChange={(e) => onChange(e.target.value)} />;
    case "select":
      return (
        <select {...common} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose…</option>
          {q.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    case "multi_select": {
      const picked = new Set(value.split("\n").filter(Boolean));
      return (
        <fieldset id={id} className="space-y-1">
          {q.options?.map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name={name}
                value={o}
                checked={picked.has(o)}
                onChange={(e) => {
                  const next = new Set(picked);
                  if (e.target.checked) next.add(o);
                  else next.delete(o);
                  onChange(q.options!.filter((x) => next.has(x)).join("\n"));
                }}
              />
              {o}
            </label>
          ))}
        </fieldset>
      );
    }
    default:
      return <input {...common} type="text" value={value} onChange={(e) => onChange(e.target.value)} />;
  }
}

export function ApplicationForm({ app }: { app: Application }) {
  const answers = app.answers ?? [];
  const toValues = () => Object.fromEntries(answers.map((q) => [q.id, q.value]));
  const [values, setValues] = useState<Record<string, string>>(toValues);
  const [coverLetter, setCoverLetter] = useState(app.cover_letter);
  // When the saved application changes (after a save, or fresh data on a
  // return visit), show what was saved.
  const [seen, setSeen] = useState(app.updated_at);
  if (seen !== app.updated_at) {
    setSeen(app.updated_at);
    setValues(toValues());
    setCoverLetter(app.cover_letter);
  }
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    saveApplication.bind(null, app.id),
    null,
  );
  const fieldErrors = state && !state.ok ? (state.fields ?? {}) : {};
  const editable = !["preparing", "submitted", "failed"].includes(app.status);
  const hasCoverLetterQuestion = answers.some((q) => q.type === "file" && /cover/i.test(q.id + q.label));

  const files = answers.filter((q) => q.type === "file");
  const questions = answers.filter((q) => q.type !== "file" && !q.sensitive);
  const personal = answers.filter((q) => q.type !== "file" && q.sensitive);

  const renderQuestion = (q: Answer) => {
    const err = fieldErrors[q.id];
    return (
      <div key={q.id} className="space-y-1">
        <input type="hidden" name="$q" value={q.id} />
        <input type="hidden" name={`$orig:${q.id}`} value={q.value} />
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={`q-${q.id}`} className="text-sm font-medium">
            {q.label}
            {q.required && <span className="text-red-600"> *</span>}
          </label>
          {q.source && <Badge tone={q.source === "ai" ? "blue" : "neutral"}>{sourceLabel[q.source]}</Badge>}
          {q.needs_review && <Badge tone="amber">Needs you</Badge>}
        </div>
        <QuestionInput
          q={q}
          value={values[q.id] ?? ""}
          onChange={(v) => setValues((prev) => ({ ...prev, [q.id]: v }))}
          invalid={!!err}
        />
        {err ? (
          <p className="text-xs text-red-600 dark:text-red-400">{err}</p>
        ) : (
          q.note && <p className="text-xs text-amber-700 dark:text-amber-400">{q.note}</p>
        )}
      </div>
    );
  };

  return (
    <form
      className="space-y-6 pb-24"
      onSubmit={(e) => {
        // Submitted by hand rather than through `action`, so React doesn't
        // reset the form afterwards (which would blank the controlled selects).
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter;
        const fd = new FormData(e.currentTarget, submitter);
        startTransition(() => formAction(fd));
      }}
    >
      <fieldset disabled={!editable || pending} className="space-y-6">
        {files.length > 0 && (
          <Card className="space-y-2">
            <h2 className="font-semibold">Attachments</h2>
            <ul className="space-y-1 text-sm">
              {files.map((q) => (
                <li key={q.id} className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{q.label}</span>
                  <span className="text-neutral-500">{q.value || (q.required ? "missing" : "none")}</span>
                  {q.needs_review && q.note && <span className="text-xs text-amber-700">{q.note}</span>}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Cover letter</h2>
            {app.cover_letter && <Badge tone="blue">Drafted by Claude</Badge>}
          </div>
          <textarea
            name="cover_letter"
            rows={12}
            className={textareaClass}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder={hasCoverLetterQuestion ? "Write a cover letter, or leave empty to skip it." : "Optional."}
          />
        </Card>

        {questions.length > 0 && (
          <Card className="space-y-4">
            <h2 className="font-semibold">Questions</h2>
            {questions.map(renderQuestion)}
          </Card>
        )}

        {personal.length > 0 && (
          <Card className="space-y-4">
            <div>
              <h2 className="font-semibold">Voluntary self-identification</h2>
              <p className="text-sm text-neutral-500">Never filled in for you. Leave blank to skip.</p>
            </div>
            {personal.map(renderQuestion)}
          </Card>
        )}

        {!app.questions_complete && (
          <p className="text-sm text-neutral-500">
            This site doesn&apos;t publish its extra questions ahead of time. Any it asks will show up when submitting.
          </p>
        )}
      </fieldset>

      {editable && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-3">
            <button
              type="submit"
              name="intent"
              value="approve"
              disabled={pending}
              className="inline-flex h-10 items-center rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {pending ? "Saving…" : app.status === "approved" ? "Save and re-approve" : "Save and approve"}
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-10 items-center rounded-lg border border-neutral-300 px-4 text-sm font-medium hover:bg-neutral-50 disabled:opacity-60 dark:border-neutral-700 dark:hover:bg-neutral-800"
            >
              Save
            </button>
            {state && (
              <p
                role={state.ok ? "status" : "alert"}
                className={`text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
              >
                {state.ok ? state.message : state.error}
              </p>
            )}
          </div>
        </div>
      )}
    </form>
  );
}
