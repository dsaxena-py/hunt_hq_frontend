"use client";

import { FileUp, Pencil, Star, Trash2 } from "lucide-react";
import { useActionState, useRef, useState } from "react";

import {
  addResume,
  makeDefaultResume,
  readOneResumeAgain,
  removeOneResume,
  renameResume,
  replaceResume,
  uploadResume,
} from "@/app/(app)/profile/actions";
import type { ActionResult, ResumeSummary } from "@/lib/types";

import { ActionButton } from "./ActionButton";
import { Badge, Card, SectionTitle, buttonClass, iconButtonClass, inputClass } from "./ui";

const fileInputClass =
  "min-w-0 flex-1 text-sm text-neutral-600 file:mr-3 file:h-9 file:cursor-pointer file:rounded-full file:border file:border-neutral-300 file:bg-white file:px-4 file:text-sm file:font-medium file:text-neutral-800 hover:file:border-neutral-400 dark:text-neutral-400 dark:file:border-neutral-700 dark:file:bg-neutral-900 dark:file:text-neutral-100";
const accept = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function Message({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return state.ok ? (
    state.message ? (
      <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
        {state.message}
      </p>
    ) : null
  ) : (
    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
      {state.error}
    </p>
  );
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function day(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/**
 * The user's resumes (up to `max`): one is the default, the others can be
 * picked per search on the Searches page.
 */
export function ResumeList({ resumes, max }: { resumes: ResumeSummary[]; max: number }) {
  return (
    <Card id="resume" className="anim-rise scroll-mt-24 space-y-5">
      <SectionTitle
        hint={
          resumes.length > 1
            ? "PDF or DOCX, up to 5 MB each. The default fills your profile and is used for searches that don't pick another."
            : "PDF or DOCX, up to 5 MB. Used when applying."
        }
      >
        {resumes.length > 1 ? "Resumes" : "Resume"}
      </SectionTitle>
      {resumes.length === 0 ? (
        <FirstUpload />
      ) : (
        <ul className="space-y-2.5">
          {resumes.map((r) => (
            <ResumeRow key={r.id} resume={r} only={resumes.length === 1} />
          ))}
        </ul>
      )}
      {resumes.length > 0 && resumes.length < max && <AddResume />}
      {resumes.length >= max && (
        <p className="text-xs text-neutral-500">You have {max} resumes, the most you can keep. Remove one to add another.</p>
      )}
    </Card>
  );
}

function FirstUpload() {
  const [state, action, pending] = useActionState(uploadResume, null);
  return (
    <form
      action={action}
      className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-4 dark:border-neutral-700 dark:bg-neutral-950/30"
    >
      <input type="file" name="file" required accept={accept} aria-label="Resume file" className={fileInputClass} />
      <button type="submit" disabled={pending} className={buttonClass.primary}>
        {pending ? "Uploading…" : "Upload"}
      </button>
      <Message state={state} />
    </form>
  );
}

function ResumeRow({ resume: r, only }: { resume: ResumeSummary; only: boolean }) {
  const [renaming, setRenaming] = useState(false);
  const [renameState, rename, renamePending] = useActionState(
    async (prev: ActionResult | null, fd: FormData) => {
      const res = await renameResume(r.id, prev, fd);
      if (res.ok) setRenaming(false);
      return res;
    },
    null,
  );
  const [replaceState, replace, replacePending] = useActionState(replaceResume.bind(null, r.id), null);
  const replaceForm = useRef<HTMLFormElement>(null);
  const title = r.name || r.file_name;

  return (
    <li className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-3 text-sm dark:border-neutral-800 dark:bg-neutral-950/40">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="grid h-12 w-10 shrink-0 place-items-center rounded-lg border border-neutral-200 bg-white font-mono text-[10px] font-semibold text-red-700 uppercase shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-red-300">
            {r.file_name.split(".").pop()}
          </span>
          <div className="min-w-0">
            {renaming ? (
              <form action={rename} className="flex items-center gap-2">
                <label htmlFor={`resume-name-${r.id}`} className="sr-only">
                  Resume name
                </label>
                <input
                  id={`resume-name-${r.id}`}
                  name="name"
                  defaultValue={r.name}
                  maxLength={60}
                  autoFocus
                  className={`${inputClass} h-8 w-56`}
                />
                <button type="submit" disabled={renamePending} className={buttonClass.secondary}>
                  {renamePending ? "Saving…" : "Save"}
                </button>
                <button type="button" onClick={() => setRenaming(false)} className={buttonClass.ghost}>
                  Cancel
                </button>
              </form>
            ) : (
              <p className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium text-neutral-900 dark:text-neutral-100">{title}</span>
                {r.is_default && !only && (
                  <Badge tone="ink" icon={<Star className="size-3" aria-hidden />}>
                    Default
                  </Badge>
                )}
              </p>
            )}
            <p className="mt-0.5 truncate text-xs text-neutral-500">
              <a href={`/profile/resume?id=${r.id}`} className="hover:underline">
                {r.file_name}
              </a>{" "}
              · {formatSize(r.size)} · uploaded {day(r.uploaded_at)}
              {r.parse_status === "parsing" && " · being read…"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {!r.is_default && (
            <ActionButton action={() => makeDefaultResume(r.id)} variant="ghost" pendingText="Saving…">
              Make default
            </ActionButton>
          )}
          {!renaming && (
            <button type="button" onClick={() => setRenaming(true)} className={iconButtonClass} aria-label={`Rename ${title}`} title="Rename">
              <Pencil className="size-4" aria-hidden />
            </button>
          )}
          <form ref={replaceForm} action={replace}>
            <label className={`${iconButtonClass} cursor-pointer`} title="Upload a new file">
              {replacePending ? (
                <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
              ) : (
                <FileUp className="size-4" aria-hidden />
              )}
              <span className="sr-only">Upload a new file for {title}</span>
              <input
                type="file"
                name="file"
                accept={accept}
                className="sr-only"
                onChange={() => replaceForm.current?.requestSubmit()}
              />
            </label>
          </form>
          <ActionButton
            action={() => removeOneResume(r.id)}
            variant="icon"
            label={`Remove ${title}`}
            pendingText="Removing…"
            confirm={
              only
                ? "Remove your resume? Hunt HQ needs one to apply and tailor, so you’ll be asked to upload another."
                : r.is_default
                  ? `Remove ${title}? Another resume becomes the default, and searches that used this one go back to the default.`
                  : `Remove ${title}? Searches that used it go back to the default resume.`
            }
          >
            <Trash2 className="size-4" aria-hidden />
          </ActionButton>
        </div>
      </div>
      {r.parse_status === "failed" && (
        <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950/50 dark:text-red-300">
          <span className="flex-1">This resume couldn&rsquo;t be read{r.parse_error ? `: ${r.parse_error}` : "."}</span>
          <ActionButton action={() => readOneResumeAgain(r.id)} pendingText="Starting…">
            Read again
          </ActionButton>
        </div>
      )}
      <div className="mt-1 empty:hidden">
        <Message state={renameState} />
        <Message state={replaceState} />
      </div>
    </li>
  );
}

function AddResume() {
  const [state, action, pending] = useActionState(addResume, null);
  const f = state && !state.ok ? state.fields : undefined;
  return (
    <form
      key={state?.ok ? "added" : "form"}
      action={action}
      className="space-y-3 rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-4 dark:border-neutral-700 dark:bg-neutral-950/30"
    >
      <div>
        <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Add another resume</p>
        <p className="mt-0.5 text-xs text-neutral-500">
          Applying for different kinds of roles? Keep a resume for each, then pick which one a search uses on the Searches page.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="new-resume-name" className="sr-only">
          Name
        </label>
        <input
          id="new-resume-name"
          name="name"
          defaultValue={f?.name ?? ""}
          maxLength={60}
          placeholder="Name, e.g. Data analyst"
          className={`${inputClass} w-56`}
        />
        <input type="file" name="file" required accept={accept} aria-label="New resume file" className={fileInputClass} />
        <button type="submit" disabled={pending} className={buttonClass.secondary}>
          {pending ? "Uploading…" : "Add resume"}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}
