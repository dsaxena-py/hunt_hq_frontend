"use client";

import { BookmarkCheck, BookmarkPlus, Check, FileText, Paperclip, Send, Sparkles, UserRound } from "lucide-react";
import { startTransition, useActionState, useState, useTransition, type CSSProperties } from "react";

import { saveApplication } from "@/app/(app)/apply/actions";
import { saveToAnswerBank } from "@/app/feature-actions";
import type { ActionResult, Answer, Application } from "@/lib/types";

import { Badge, Card, SectionTitle, buttonClass, inputClass, textareaClass } from "./ui";
import { EXTENSION } from "@/lib/features";

const sourceLabel: Record<Answer["source"], string> = {
  profile: "From profile",
  ai: "Drafted by Claude",
  user: "Your answer",
  bank: "From your answer bank",
  "": "",
};

/** Saves a written answer to the answer bank, for the same question on later applications. */
function SaveToBank({ question, answer }: { question: string; answer: string }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [savedFor, setSavedFor] = useState("");
  if (!answer.trim()) return null;
  const saved = result?.ok && savedFor === answer;
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={pending || saved}
        onClick={() =>
          start(async () => {
            const res = await saveToAnswerBank(question, answer);
            setResult(res);
            if (res.ok) setSavedFor(answer);
          })
        }
        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-800 disabled:opacity-70 dark:hover:text-neutral-200"
      >
        {saved ? <Check className="size-3.5" aria-hidden /> : <BookmarkPlus className="size-3.5" aria-hidden />}
        {pending ? "Saving…" : saved ? "In your answer bank" : "Save to answer bank"}
      </button>
      {result && !result.ok && (
        <span role="alert" className="text-xs text-red-600 dark:text-red-400">
          {result.error}
        </span>
      )}
    </span>
  );
}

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
  const editable = !["preparing", "submitting", "submitted", "failed"].includes(app.status);
  const hasCoverLetterQuestion = answers.some((q) => q.type === "file" && /cover/i.test(q.id + q.label));

  const files = answers.filter((q) => q.type === "file");
  const questions = answers.filter((q) => q.type !== "file" && !q.sensitive);
  const personal = answers.filter((q) => q.type !== "file" && q.sensitive);

  const renderQuestion = (q: Answer) => {
    const err = fieldErrors[q.id];
    return (
      <div
        key={q.id}
        className={`space-y-1.5 rounded-xl transition-colors ${q.needs_review ? "-mx-3 bg-amber-50/70 px-3 py-3 dark:bg-amber-950/30" : ""}`}
      >
        <input type="hidden" name="$q" value={q.id} />
        <input type="hidden" name={`$orig:${q.id}`} value={q.value} />
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={`q-${q.id}`} className="text-sm font-medium">
            {q.label}
            {q.required && <span className="text-red-600"> *</span>}
          </label>
          {q.source && (
            <Badge
              tone={q.source === "ai" ? "blue" : q.source === "user" || q.source === "bank" ? "green" : "neutral"}
              icon={
                q.source === "ai" ? (
                  <Sparkles className="size-3" strokeWidth={2} aria-hidden />
                ) : q.source === "bank" ? (
                  <BookmarkCheck className="size-3" strokeWidth={2} aria-hidden />
                ) : q.source === "user" ? (
                  <Check className="size-3" strokeWidth={2.4} aria-hidden />
                ) : (
                  <UserRound className="size-3" strokeWidth={2} aria-hidden />
                )
              }
            >
              {sourceLabel[q.source]}
            </Badge>
          )}
          {q.needs_review && (
            <Badge tone="amber" pulse>
              Needs you
            </Badge>
          )}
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
        {editable && q.source !== "profile" && (q.type === "text" || q.type === "textarea") && (
          <SaveToBank question={q.label} answer={values[q.id] ?? ""} />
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
          <Card className="anim-rise space-y-3" style={{ "--i": 1 } as CSSProperties}>
            <SectionTitle>Attachments</SectionTitle>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              {files.map((q) => (
                <li
                  key={q.id}
                  className="flex min-w-0 items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 py-2.5 dark:border-neutral-800 dark:bg-neutral-950/40"
                >
                  <span className="grid size-8 place-items-center rounded-lg bg-white shadow-sm dark:bg-neutral-800">
                    <Paperclip className="size-4 text-neutral-500" strokeWidth={1.8} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium">{q.label}</span>
                    <span className="block text-xs break-words text-neutral-500">
                      {q.value || (q.required ? "missing" : "none")}
                    </span>
                  </span>
                  {q.needs_review && q.note && <span className="text-xs text-amber-700">{q.note}</span>}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="anim-rise space-y-3" style={{ "--i": 2 } as CSSProperties}>
          <div className="flex items-center justify-between gap-2">
            <SectionTitle>Cover letter</SectionTitle>
            {app.cover_letter && (
              <Badge tone="blue" icon={<FileText className="size-3" strokeWidth={2} aria-hidden />}>
                Drafted by Claude
              </Badge>
            )}
          </div>
          <textarea
            name="cover_letter"
            rows={12}
            className={`${textareaClass} font-[450] leading-7`}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder={hasCoverLetterQuestion ? "Write a cover letter, or leave empty to skip it." : "Optional."}
          />
        </Card>

        {questions.length > 0 && (
          <Card className="anim-rise space-y-4" style={{ "--i": 3 } as CSSProperties}>
            <SectionTitle hint="Filled from your profile, or drafted by Claude. Edit anything.">Questions</SectionTitle>
            {questions.map(renderQuestion)}
          </Card>
        )}

        {personal.length > 0 && (
          <Card className="anim-rise space-y-4" style={{ "--i": 4 } as CSSProperties}>
            <SectionTitle hint="Never filled in for you. Leave blank to skip.">Voluntary self-identification</SectionTitle>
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
        <div className="fixed inset-x-0 bottom-4 z-10 px-4">
          <div className="anim-rise mx-auto flex max-w-3xl flex-wrap items-center gap-2 rounded-[26px] border border-neutral-200/80 bg-white/85 p-2 shadow-[0_18px_40px_-18px_rgb(31_28_25/0.45)] backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-900/85" style={{ "--i": 5 } as CSSProperties}>
            {EXTENSION && (
            <button type="submit" name="intent" value="approve" disabled={pending} className={buttonClass.primary}>
              {pending ? (
                <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
              ) : (
                <Send className="size-4" strokeWidth={1.8} aria-hidden />
              )}
              {pending ? "Saving…" : app.status === "approved" ? "Save and re-queue" : "Save and approve"}
            </button>
            )}
            <button type="submit" disabled={pending} className={EXTENSION ? buttonClass.ghost : buttonClass.primary}>
              Save
            </button>
            {state && (
              <p
                role={state.ok ? "status" : "alert"}
                className={`anim-rise px-2 text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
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
