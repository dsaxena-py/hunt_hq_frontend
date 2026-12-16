"use client";

import { useState, useTransition } from "react";

import type { ActionResult } from "@/lib/types";

import { buttonClass } from "./ui";

const variants = buttonClass;

/** Runs a server action on click, showing a pending state and any error. */
export function ActionButton({
  action,
  children,
  pendingText,
  variant = "secondary",
  confirm,
}: {
  action: () => Promise<ActionResult>;
  children: React.ReactNode;
  pendingText?: string;
  variant?: keyof typeof variants;
  confirm?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          setMessage(null);
          startTransition(async () => {
            const res = await action();
            if (!res.ok) setMessage({ text: res.error, error: true });
            else if (res.message) setMessage({ text: res.message, error: false });
          });
        }}
        className={variants[variant]}
      >
        {pending ? (
          <>
            <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
            {pendingText ?? "Working…"}
          </>
        ) : (
          children
        )}
      </button>
      {message && (
        <span
          role={message.error ? "alert" : "status"}
          className={`anim-rise text-xs ${message.error ? "text-red-600 dark:text-red-400" : "text-neutral-500"}`}
        >
          {message.text}
        </span>
      )}
    </span>
  );
}
