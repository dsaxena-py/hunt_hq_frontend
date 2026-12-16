"use client";

import { FileUp } from "lucide-react";
import { useActionState, useRef, useState } from "react";

import type { ActionResult } from "@/lib/types";

/** A drop zone that uploads the resume as soon as a file is chosen or dropped. */
export function ResumeDrop({ action: serverAction }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult> }) {
  const [state, action, pending] = useActionState(serverAction, null);
  const [over, setOver] = useState(false);
  const [name, setName] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);

  function choose(files: FileList | null) {
    if (!files?.length || !input.current) return;
    if (input.current.files !== files) {
      const dt = new DataTransfer();
      dt.items.add(files[0]);
      input.current.files = dt.files;
    }
    setName(files[0].name);
    form.current?.requestSubmit();
  }

  return (
    <form ref={form} action={action}>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          choose(e.dataTransfer.files);
        }}
        className={`group flex cursor-pointer flex-col items-center gap-3 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition ${
          over
            ? "scale-[1.01] border-neutral-900 bg-neutral-900/[0.04] dark:border-neutral-100 dark:bg-white/5"
            : "border-neutral-300 bg-white/60 hover:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900/40"
        }`}
      >
        <span className="grid size-14 place-items-center rounded-2xl bg-neutral-900 text-white shadow-lg transition group-hover:-translate-y-0.5 dark:bg-neutral-100 dark:text-neutral-900">
          {pending ? (
            <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
          ) : (
            <FileUp className="size-6" aria-hidden />
          )}
        </span>
        <span className="font-display text-2xl">{pending ? `Uploading ${name}…` : "Drop your resume here"}</span>
        <span className="text-sm text-neutral-500">or click to choose a file · PDF or DOCX, up to 5 MB</span>
        <input
          ref={input}
          type="file"
          name="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          required
          disabled={pending}
          onChange={(e) => choose(e.target.files)}
          className="sr-only"
        />
      </label>
      {state && !state.ok && (
        <p role="alert" className="mt-3 text-center text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
    </form>
  );
}
