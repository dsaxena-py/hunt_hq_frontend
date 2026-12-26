"use client";

import { Check, Copy, FileSearch, Plus, Sparkles, X } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { saveEssay, startEssayDraft, startEssayReview } from "@/app/college-doc-actions";
import { ESSAY_KINDS, FACT_TOPICS, MIN_REVIEW_WORDS, wordCount } from "@/lib/college";
import type { CollegeEssay, EssayFact } from "@/lib/types";

import { buttonClass, iconButtonClass, inputClass, textareaClass } from "../ui";

const label = "mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

function Message({ msg }: { msg: { text: string; error: boolean } | null }) {
  if (!msg) return null;
  return (
    <p role={msg.error ? "alert" : "status"} className={`text-sm ${msg.error ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}>
      {msg.text}
    </p>
  );
}

/**
 * The student's text, with a live word count. Asking for a review saves
 * first, since the AI reviews the saved text.
 */
export function EssayEditor({ essay, canHelp }: { essay: CollegeEssay; canHelp: boolean }) {
  const [text, setText] = useState(essay.text);
  const [saved, setSaved] = useState(essay.text);
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [pending, start] = useTransition();
  const dirty = text !== saved;
  // Take the server's text when it changes (another tab, "Use this draft"), unless the student is mid-edit.
  const [seen, setSeen] = useState(essay.updated_at);
  if (essay.updated_at !== seen) {
    setSeen(essay.updated_at);
    if (!dirty) {
      setText(essay.text);
      setSaved(essay.text);
    }
  }
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const words = wordCount(text);
  const over = essay.word_limit > 0 && words > essay.word_limit;
  const save = (then?: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      setMsg(null);
      if (dirty) {
        const res = await saveEssay(essay.id, { text });
        if (!res.ok) return setMsg({ text: res.error, error: true });
        setSaved(text);
        if (!then) setMsg({ text: "Saved.", error: false });
      }
      if (then) {
        const res = await then();
        if (!res.ok) setMsg({ text: res.error ?? "Something went wrong.", error: true });
      }
    });
  const reviewing = essay.review_status === "working";
  const unchanged = essay.review_status === "ready" && !essay.review_stale && !dirty;

  return (
    <div className="space-y-3">
      <label htmlFor="essay_text" className="sr-only">
        Your text
      </label>
      <textarea
        id="essay_text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "s") {
            e.preventDefault();
            save();
          }
        }}
        maxLength={30000}
        spellCheck
        lang={essay.language}
        placeholder="Write or paste your draft here."
        className={`${textareaClass} min-h-[28rem] font-serif text-[1.05rem] leading-8`}
      />
      <div className="flex flex-wrap items-center gap-3">
        <span className={`text-sm tabular-nums ${over ? "font-medium text-amber-700 dark:text-amber-400" : "text-neutral-500"}`} aria-live="polite">
          {words} {words === 1 ? "word" : "words"}
          {essay.word_limit > 0 && <> of {essay.word_limit}{over && ": over the limit"}</>}
        </span>
        <span className="flex-1" />
        {dirty && <span className="text-xs text-neutral-500">Unsaved changes</span>}
        <button type="button" onClick={() => save()} disabled={pending || !dirty} className={buttonClass.secondary}>
          {pending && !reviewing ? "Saving…" : "Save"}
        </button>
        {canHelp && (
          <button
            type="button"
            onClick={() => save(() => startEssayReview(essay.id))}
            disabled={pending || reviewing || words < MIN_REVIEW_WORDS || unchanged}
            title={words < MIN_REVIEW_WORDS ? `Write at least ${MIN_REVIEW_WORDS} words first` : unchanged ? "Change the text to review it again" : undefined}
            className={buttonClass.primary}
          >
            <FileSearch className="size-4" aria-hidden />
            {reviewing ? "Reviewing…" : essay.review_status === "ready" ? "Review again" : "Review my text"}
          </button>
        )}
      </div>
      <Message msg={msg} />
    </div>
  );
}

type Fact = { topic: string; text: string };

/** The student's facts; a draft uses only these and their profile. */
export function FactsEditor({ essay, profileFacts, canHelp }: { essay: CollegeEssay; profileFacts: EssayFact[]; canHelp: boolean }) {
  const initial = essay.facts.map((f) => ({ topic: f.topic, text: f.text }));
  const [facts, setFacts] = useState<Fact[]>(initial.length ? initial : [{ topic: "why_program", text: "" }]);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);
  const dirty = JSON.stringify(facts.filter((f) => f.text.trim())) !== JSON.stringify(initial);
  const filled = facts.filter((f) => f.text.trim());
  const run = (draft: boolean) =>
    start(async () => {
      setMsg(null);
      if (dirty || !draft) {
        const res = await saveEssay(essay.id, { facts: filled });
        if (!res.ok) return setMsg({ text: res.error, error: true });
        if (!draft) setMsg({ text: "Facts saved.", error: false });
      }
      if (draft) {
        const res = await startEssayDraft(essay.id);
        if (!res.ok) setMsg({ text: res.error, error: true });
      }
    });
  const drafting = essay.draft_status === "working";
  return (
    <div className="space-y-4">
      <ol className="space-y-3">
        {facts.map((f, i) => (
          <li key={i} className="grid gap-2 sm:grid-cols-[11rem_1fr_auto]">
            <label htmlFor={`fact-topic-${i}`} className="sr-only">
              Fact {i + 1} topic
            </label>
            <select
              id={`fact-topic-${i}`}
              value={f.topic}
              onChange={(e) => setFacts(facts.map((x, j) => (j === i ? { ...x, topic: e.target.value } : x)))}
              className={inputClass}
            >
              {FACT_TOPICS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <label htmlFor={`fact-text-${i}`} className="sr-only">
              Fact {i + 1}
            </label>
            <textarea
              id={`fact-text-${i}`}
              value={f.text}
              rows={2}
              maxLength={1000}
              onChange={(e) => setFacts(facts.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
              placeholder={i === 0 ? "e.g. Built a tool in my final-year project that sorts hospital records; 3 clinics used it." : "Another fact, in your own words"}
              className={`${textareaClass} min-h-11`}
            />
            <button type="button" onClick={() => setFacts(facts.filter((_, j) => j !== i))} className={`${iconButtonClass} self-start`} aria-label={`Remove fact ${i + 1}`} title="Remove">
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setFacts([...facts, { topic: "other", text: "" }])} disabled={facts.length >= 25} className={buttonClass.ghost}>
          <Plus className="size-4" aria-hidden />
          Add a fact
        </button>
        <span className="flex-1" />
        <button type="button" onClick={() => run(false)} disabled={pending || !dirty} className={buttonClass.secondary}>
          Save facts
        </button>
        {canHelp && (
          <button type="button" onClick={() => run(true)} disabled={pending || drafting || filled.length === 0} className={buttonClass.primary}>
            <Sparkles className="size-4" aria-hidden />
            {drafting ? "Drafting…" : essay.draft_status === "ready" ? "Draft again" : "Write a first draft"}
          </button>
        )}
      </div>
      <Message msg={msg} />
      {profileFacts.length > 0 && (
        <details className="text-sm text-neutral-600 dark:text-neutral-400">
          <summary className="cursor-pointer">Also used from your profile ({profileFacts.length})</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {profileFacts.map((f) => (
              <li key={f.key}>{f.text}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** Copies the draft, or puts it in the editor in place of the text. */
export function DraftActions({ essayId, draft, hasText }: { essayId: number; draft: string; hasText: boolean }) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState<"" | "copied" | "used">("");
  const [error, setError] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(draft);
          setDone("copied");
        }}
        className={buttonClass.secondary}
      >
        {done === "copied" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {done === "copied" ? "Copied" : "Copy"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (hasText && !window.confirm("Replace your text with this draft? Your current text will be lost.")) return;
          setError("");
          start(async () => {
            const res = await saveEssay(essayId, { text: draft });
            if (res.ok) setDone("used");
            else setError(res.error);
          });
        }}
        className={buttonClass.primary}
      >
        {pending ? "Saving…" : hasText ? "Replace my text with it" : "Use as my text"}
      </button>
      {done === "used" && <span role="status" className="text-sm text-emerald-700 dark:text-emerald-400">It&apos;s in the editor now. Fill in the [brackets].</span>}
      {error && (
        <span role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </span>
      )}
    </div>
  );
}

/** Title, kind, language, program, word limit and the question. */
export function EssayDetails({ essay, programs }: { essay: CollegeEssay; programs: { id: number; name: string }[] }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const get = (k: string) => String(fd.get(k) ?? "");
        start(async () => {
          const res = await saveEssay(essay.id, {
            title: get("title"),
            kind: get("kind"),
            language: get("language"),
            prompt: get("prompt"),
            word_limit: Number(get("word_limit")) || 0,
            program_id: Number(get("program_id")) || 0,
          });
          setMsg(res.ok ? { text: "Saved.", error: false } : { text: res.error, error: true });
        });
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="d_title" className={label}>
            Title
          </label>
          <input id="d_title" name="title" maxLength={200} defaultValue={essay.title} className={inputClass} />
        </div>
        <div>
          <label htmlFor="d_program" className={label}>
            For
          </label>
          <select id="d_program" name="program_id" defaultValue={essay.program_id ?? ""} className={inputClass}>
            <option value="">No program (a general draft)</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="d_kind" className={label}>
            Document
          </label>
          <select id="d_kind" name="kind" defaultValue={essay.kind} className={inputClass}>
            {ESSAY_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="d_language" className={label}>
            Language
          </label>
          <select id="d_language" name="language" defaultValue={essay.language} className={inputClass}>
            <option value="en">English</option>
            <option value="de">German</option>
          </select>
        </div>
        <div>
          <label htmlFor="d_limit" className={label}>
            Word limit
          </label>
          <input id="d_limit" name="word_limit" type="number" min={0} max={5000} defaultValue={essay.word_limit || ""} placeholder="None" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="d_prompt" className={label}>
          The university&apos;s question or instructions
        </label>
        <textarea id="d_prompt" name="prompt" maxLength={4000} defaultValue={essay.prompt} placeholder="Paste it here, so the review and draft answer it." className={textareaClass} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.secondary}>
          {pending ? "Saving…" : "Save details"}
        </button>
        <Message msg={msg} />
      </div>
    </form>
  );
}
