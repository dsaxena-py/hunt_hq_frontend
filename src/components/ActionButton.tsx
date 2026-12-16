"use client";

import { useState, useTransition } from "react";

import type { ActionResult } from "@/lib/types";

const variants = {
  primary: "bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-emerald-600/60",
  secondary:
    "border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800",
  ghost: "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
  danger: "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950",
};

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
        className={`inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors disabled:cursor-wait ${variants[variant]}`}
      >
        {pending ? (pendingText ?? "…") : children}
      </button>
      {message && (
        <span
          role={message.error ? "alert" : "status"}
          className={`text-xs ${message.error ? "text-red-600 dark:text-red-400" : "text-neutral-500"}`}
        >
          {message.text}
        </span>
      )}
    </span>
  );
}
