"use client";

import { Mic, SkipForward } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { answerMock, startMock } from "@/app/feature-actions";

import { buttonClass, textareaClass } from "./ui";

const MAX = 5000;

/** Starts a new session and shows it (the newest is shown by default). */
export function StartMock({ jobId, label = "Start a mock interview", variant = "primary" }: {
  jobId: number;
  label?: string;
  variant?: keyof typeof buttonClass;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        className={buttonClass[variant]}
        onClick={() =>
          start(async () => {
            const res = await startMock(jobId);
            if (res.ok) {
              setError("");
              router.replace(`/jobs/${jobId}/mock`, { scroll: false });
            } else setError(res.error);
          })
        }
      >
        <Mic className="size-4" strokeWidth={1.8} aria-hidden />
        {pending ? "Starting…" : label}
      </button>
      {error && (
        <span role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </span>
      )}
    </span>
  );
}

/** The answer box for the current question. */
export function MockAnswer({
  id,
  index,
  defaultAnswer = "",
  error: savedError,
}: {
  id: number;
  index: number;
  defaultAnswer?: string;
  error?: string;
}) {
  const fieldId = useId();
  const [answer, setAnswer] = useState(defaultAnswer);
  const [error, setError] = useState(savedError ?? "");
  const [pending, start] = useTransition();
  const [skipping, setSkipping] = useState(false);

  const send = (skip: boolean) =>
    start(async () => {
      setSkipping(skip);
      const res = await answerMock(id, index, skip ? "" : answer, skip);
      if (!res.ok) setError(res.error);
    });

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!answer.trim()) {
          setError("Write an answer, or skip the question.");
          return;
        }
        send(false);
      }}
    >
      <label htmlFor={fieldId} className="sr-only">
        Your answer
      </label>
      <textarea
        id={fieldId}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        maxLength={MAX}
        rows={7}
        placeholder="Answer as you would out loud. Specific beats long."
        aria-invalid={!!error || undefined}
        className={textareaClass}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending && !skipping ? "Sending…" : "Send answer"}
        </button>
        <button type="button" disabled={pending} onClick={() => send(true)} className={buttonClass.ghost}>
          <SkipForward className="size-4" strokeWidth={1.8} aria-hidden />
          {pending && skipping ? "Skipping…" : "Skip"}
        </button>
        <span className="ml-auto text-xs text-neutral-500 tabular-nums">
          {answer.length.toLocaleString("en-US")} / {MAX.toLocaleString("en-US")}
        </span>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}
