"use client";

import { Check, Download, Eye, Lightbulb, Minus, Plus, RotateCcw, Sparkles, Undo2, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState, useTransition, type CSSProperties } from "react";

import { checkResume, saveResumeChoices } from "@/app/actions";
import { normSkill, tailor } from "@/lib/tailor";
import { MAX_SKILLS, type ResumeDoc, type ResumeReview, type SkillRank } from "@/lib/types";

import { ResumePreview } from "./ResumePreview";
import { Badge, buttonClass, inputClass } from "./ui";

function ScoreRing({ score }: { score: number }) {
  const reduce = useReducedMotion();
  const r = 42;
  const tone = score >= 75 ? "text-emerald-600" : score >= 50 ? "text-amber-500" : "text-red-500";
  return (
    <div className="relative size-28 shrink-0">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" className="stroke-neutral-200 dark:stroke-neutral-800" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          stroke="currentColor"
          className={tone}
          initial={{ pathLength: reduce ? score / 100 : 0 }}
          animate={{ pathLength: score / 100 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-display text-4xl leading-none tabular-nums">{score}</p>
          <p className="mt-0.5 text-[10px] font-medium tracking-wider text-neutral-500 uppercase">fit</p>
        </div>
      </div>
    </div>
  );
}

function Tick({ checked }: { checked: boolean }) {
  return (
    <span
      className={`grid size-5 shrink-0 place-items-center rounded-md border transition ${
        checked
          ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
          : "border-neutral-300 bg-white dark:border-neutral-600 dark:bg-neutral-900"
      }`}
      aria-hidden
    >
      {checked && <Check className="size-3.5" strokeWidth={3} />}
    </span>
  );
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

const relevanceOrder = { low: 0, medium: 1, high: 2 } as const;

/**
 * The resume's skills that are best to drop, least relevant first. Within a
 * relevance level, skills later on the resume go first: resumes usually list
 * their strongest skills first.
 */
function dropSuggestions(ranks: SkillRank[], kept: string[], n: number): string[] {
  if (n <= 0) return [];
  const keptSet = new Set(kept.map(normSkill));
  return ranks
    .map((r, i) => ({ ...r, i }))
    .filter((r) => keptSet.has(normSkill(r.skill)))
    .sort((x, y) => relevanceOrder[x.relevance] - relevanceOrder[y.relevance] || y.i - x.i)
    .slice(0, n)
    .map((r) => r.skill);
}

const relevanceGroups: { key: SkillRank["relevance"]; title: string; dot: string }[] = [
  { key: "high", title: "Asked for in this job", dot: "bg-emerald-500" },
  { key: "medium", title: "Useful for this role", dot: "bg-neutral-400" },
  { key: "low", title: "Not needed for this job", dot: "bg-amber-500" },
];

/**
 * The resume check for one job: fit score, skills the job asks for that the
 * resume doesn't show (ticked only if the user has them), bullet rewrites,
 * and a live preview of the tailored resume.
 */
export function ResumeTailor({
  jobId,
  review,
  original,
  outdated,
}: {
  jobId: number;
  review: ResumeReview;
  original: ResumeDoc;
  outdated: boolean;
}) {
  const a = review.analysis;
  const saved = review.selection;
  const missing = a.missing ?? [];
  const suggestedSkills = new Set(missing.map((m) => m.skill));

  const [skills, setSkills] = useState<string[]>(saved.add_skills ?? []);
  const [removed, setRemoved] = useState<string[]>(saved.remove_skills ?? []);
  const [bullets, setBullets] = useState<string[]>(saved.bullet_ids ?? []);
  const [useSummary, setUseSummary] = useState(saved.use_summary);
  const [custom, setCustom] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [checking, startCheck] = useTransition();

  // Pick up a new check (or choices saved elsewhere) when the server data changes.
  const [seen, setSeen] = useState(review.updated_at);
  if (seen !== review.updated_at) {
    setSeen(review.updated_at);
    setSkills(saved.add_skills ?? []);
    setRemoved(saved.remove_skills ?? []);
    setBullets(saved.bullet_ids ?? []);
    setUseSummary(saved.use_summary);
  }

  const selection = { add_skills: skills, remove_skills: removed, bullet_ids: bullets, use_summary: useSummary };
  const preview = useMemo(
    () => tailor(original, a, { add_skills: skills, remove_skills: removed, bullet_ids: bullets, use_summary: useSummary }),
    [original, a, skills, removed, bullets, useSummary],
  );
  const dirty =
    !sameSet(skills, saved.add_skills ?? []) ||
    !sameSet(removed, saved.remove_skills ?? []) ||
    !sameSet(bullets, saved.bullet_ids ?? []) ||
    useSummary !== saved.use_summary;
  const changes =
    preview.marks.addedSkills.size +
    preview.marks.removedSkills.size +
    preview.marks.changedBullets.size +
    (preview.marks.summaryChanged ? 1 : 0);

  // Every resume skill with its relevance (checks run before ranking existed
  // have none, so everything counts as useful).
  const ranks: SkillRank[] = useMemo(() => {
    const byName = new Map((a.skill_ranks ?? []).map((r) => [normSkill(r.skill), r]));
    return (original.skills ?? []).map((sk) => byName.get(normSkill(sk)) ?? { skill: sk, relevance: "medium", reason: "" });
  }, [a.skill_ranks, original.skills]);
  const skillCount = preview.doc.skills?.length ?? 0;
  const over = skillCount - MAX_SKILLS;
  const suggestions = dropSuggestions(ranks, preview.doc.skills ?? [], over);
  const isRemoved = (sk: string) => removed.some((r) => normSkill(r) === normSkill(sk));
  const toggleRemoved = (sk: string) =>
    setRemoved(isRemoved(sk) ? removed.filter((r) => normSkill(r) !== normSkill(sk)) : [...removed, sk]);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function addCustom() {
    const v = custom.trim();
    if (!v || v.length > 60) return;
    if (!skills.some((s) => s.toLowerCase() === v.toLowerCase())) setSkills([...skills, v]);
    setCustom("");
  }

  function save() {
    setMessage(null);
    start(async () => {
      const r = await saveResumeChoices(jobId, selection);
      setMessage(r.ok ? { ok: true, text: "Finalized. Your download and applications for this job use this version." } : { ok: false, text: r.error });
    });
  }

  function recheck() {
    startCheck(async () => {
      const r = await checkResume(jobId);
      if (!r.ok) setMessage({ ok: false, text: r.error });
    });
  }

  return (
    <div className="space-y-6">
      {outdated && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-200">
          You uploaded a new resume since this check.
          <button type="button" onClick={recheck} disabled={checking} className={buttonClass.secondary}>
            <RotateCcw className="size-3.5" aria-hidden />
            Check again
          </button>
        </div>
      )}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <ScoreRing score={a.score} />
        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">{a.verdict}</p>
          {(a.matched?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {a.matched!.map((m) => (
                <Badge key={m} tone="green" icon={<Check className="size-3" strokeWidth={2.5} />}>
                  {m}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_minmax(0,28rem)]">
        <div className="space-y-6">
          <section className="space-y-3">
            <div>
              <h3 className="font-display text-xl">Skills this job asks for</h3>
              <p className="text-sm text-neutral-500">
                Your resume doesn’t show these. Tick only the ones you really have; nothing is added unless you tick it.
              </p>
            </div>
            {missing.length === 0 && <p className="text-sm text-neutral-500">No gaps found. Your skills cover what this job lists.</p>}
            <ul className="grid gap-2 sm:grid-cols-2">
              {missing.map((m, i) => {
                const on = skills.includes(m.skill);
                return (
                  <li key={m.skill} className="anim-rise" style={{ "--i": i } as CSSProperties}>
                    <button
                      type="button"
                      onClick={() => toggle(skills, setSkills, m.skill)}
                      aria-pressed={on}
                      className={`flex h-full w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                        on
                          ? "border-neutral-900 bg-neutral-900/[0.03] dark:border-neutral-200 dark:bg-white/5"
                          : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
                      }`}
                    >
                      <Tick checked={on} />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-medium">{m.skill}</span>
                          <Badge tone={m.importance === "required" ? "amber" : "neutral"}>{m.importance}</Badge>
                        </span>
                        {m.evidence && <span className="mt-1 block text-xs text-neutral-500 italic">“{m.evidence}”</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap items-center gap-2">
              {skills
                .filter((s) => !suggestedSkills.has(s))
                .map((s) => (
                  <span key={s} className="inline-flex h-8 items-center gap-1 rounded-full bg-neutral-900 pr-1 pl-3 text-sm text-white dark:bg-neutral-100 dark:text-neutral-900">
                    {s}
                    <button type="button" onClick={() => toggle(skills, setSkills, s)} className="grid size-6 place-items-center rounded-full hover:bg-white/15" aria-label={`Remove ${s}`}>
                      <X className="size-3.5" aria-hidden />
                    </button>
                  </span>
                ))}
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  addCustom();
                }}
              >
                <input
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  maxLength={60}
                  placeholder="Add another skill you have"
                  aria-label="Add another skill you have"
                  className={`${inputClass} h-9 w-56`}
                />
                <button type="submit" className={buttonClass.ghost} disabled={!custom.trim()}>
                  <Plus className="size-3.5" aria-hidden />
                  Add
                </button>
              </form>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-display text-xl">Your skills on this resume</h3>
                <p className="text-sm text-neutral-500">
                  A resume lists at most {MAX_SKILLS} skills. Tap a skill to leave it off this version; tap again to bring it back.
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-sm font-medium tabular-nums ${
                  over > 0
                    ? "bg-red-50 text-red-700 ring-1 ring-red-600/20 dark:bg-red-950/40 dark:text-red-300"
                    : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                }`}
                aria-live="polite"
              >
                {skillCount} / {MAX_SKILLS}
              </span>
            </div>

            {over > 0 && (
              <div className="anim-pop space-y-2 rounded-2xl bg-red-50/70 p-4 text-sm ring-1 ring-red-600/15 dark:bg-red-950/30">
                <p className="text-red-800 dark:text-red-200">
                  {over === 1 ? "One skill" : `${over} skills`} over the limit. Swap out the least relevant:
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {suggestions.map((sk) => (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleRemoved(sk)}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-red-300 bg-white px-3 text-sm text-red-800 hover:border-red-500 dark:border-red-800 dark:bg-neutral-900 dark:text-red-200"
                    >
                      <Minus className="size-3.5" aria-hidden />
                      {sk}
                    </button>
                  ))}
                  {suggestions.length > 1 && (
                    <button type="button" onClick={() => setRemoved([...removed, ...suggestions])} className={buttonClass.ghost}>
                      Remove all {suggestions.length}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-3">
              {relevanceGroups.map((g) => {
                const items = ranks.filter((r) => r.relevance === g.key);
                if (items.length === 0) return null;
                return (
                  <div key={g.key}>
                    <p className="mb-1.5 flex items-center gap-2 text-xs font-medium text-neutral-500">
                      <span className={`size-2 rounded-full ${g.dot}`} aria-hidden />
                      {g.title}
                      <span className="tabular-nums">· {items.length}</span>
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {items.map((r) => {
                        const off = isRemoved(r.skill);
                        return (
                          <li key={r.skill}>
                            <button
                              type="button"
                              onClick={() => toggleRemoved(r.skill)}
                              aria-pressed={!off}
                              title={r.reason || undefined}
                              className={`group inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition ${
                                off
                                  ? "border-dashed border-neutral-300 text-neutral-400 line-through dark:border-neutral-700"
                                  : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                              }`}
                            >
                              {r.skill}
                              {off ? (
                                <Undo2 className="size-3.5" aria-label="Bring back" />
                              ) : (
                                <X className="size-3.5 text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-200" aria-label="Leave off" />
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {(a.bullet_edits?.length ?? 0) > 0 && (
            <section className="space-y-3">
              <div>
                <h3 className="font-display text-xl">Clearer bullets for this role</h3>
                <p className="text-sm text-neutral-500">Same facts, reworded toward what this job looks for. Pick the ones you like.</p>
              </div>
              <ul className="space-y-2">
                {a.bullet_edits!.map((e) => {
                  const on = bullets.includes(e.id);
                  const role = original.experience?.[e.experience];
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => toggle(bullets, setBullets, e.id)}
                        aria-pressed={on}
                        className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                          on
                            ? "border-neutral-900 bg-neutral-900/[0.03] dark:border-neutral-200 dark:bg-white/5"
                            : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
                        }`}
                      >
                        <Tick checked={on} />
                        <span className="min-w-0 space-y-1.5 text-sm">
                          {role && <span className="block text-xs text-neutral-500">{[role.title, role.company].filter(Boolean).join(" · ")}</span>}
                          <span className="block text-neutral-500 line-through decoration-neutral-300">{e.original}</span>
                          <span className="block text-neutral-900 dark:text-neutral-100">{e.suggested}</span>
                          {e.reason && <span className="block text-xs text-neutral-500">{e.reason}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {a.summary_suggested && (
            <section className="space-y-3">
              <h3 className="font-display text-xl">A summary aimed at this role</h3>
              <button
                type="button"
                onClick={() => setUseSummary(!useSummary)}
                aria-pressed={useSummary}
                className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  useSummary
                    ? "border-neutral-900 bg-neutral-900/[0.03] dark:border-neutral-200 dark:bg-white/5"
                    : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
                }`}
              >
                <Tick checked={useSummary} />
                <span className="space-y-1.5 text-sm">
                  <span className="block text-neutral-900 dark:text-neutral-100">{a.summary_suggested}</span>
                  {a.summary_reason && <span className="block text-xs text-neutral-500">{a.summary_reason}</span>}
                </span>
              </button>
            </section>
          )}

          {(a.tips?.length ?? 0) > 0 && (
            <section className="rounded-2xl bg-amber-50/70 p-4 ring-1 ring-amber-600/15 dark:bg-amber-950/30">
              <p className="flex items-center gap-2 text-sm font-medium text-amber-900 dark:text-amber-200">
                <Lightbulb className="size-4" aria-hidden />
                Worth a look
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-amber-900/90 dark:text-amber-100/80">
                {a.tips!.map((t) => (
                  <li key={t} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-current" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-3 xl:sticky xl:top-24 xl:self-start">
          <p className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
            <Eye className="size-4" aria-hidden />
            Preview
            {changes > 0 && <Badge tone="green">{changes === 1 ? "1 change" : `${changes} changes`}</Badge>}
          </p>
          <div className="max-h-[38rem] overflow-y-auto rounded-xl">
            <ResumePreview doc={preview.doc} marks={preview.marks} />
          </div>
        </aside>
      </div>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-2 rounded-[26px] border border-neutral-200/80 bg-white/85 p-2 shadow-[0_18px_40px_-18px_rgb(31_28_25/0.45)] backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-900/85">
        <button type="button" onClick={save} disabled={pending || !dirty || over > 0} className={buttonClass.primary}>
          {pending ? (
            <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
          ) : (
            <Sparkles className="size-4" aria-hidden />
          )}
          {pending ? "Saving…" : dirty ? "Finalize resume" : "Finalized"}
        </button>
        {dirty ? (
          <span className="px-2 text-xs text-neutral-500">
            {over > 0 ? `Remove ${over} more skill${over === 1 ? "" : "s"} first` : "Finalize to update the PDF"}
          </span>
        ) : (
          <a href={`/jobs/${jobId}/resume`} download className={buttonClass.secondary}>
            <Download className="size-4" aria-hidden />
            <span className="sm:hidden">PDF</span>
            <span className="hidden sm:inline">Download PDF</span>
          </a>
        )}
        <button type="button" onClick={recheck} disabled={checking} aria-label="Check again" className={buttonClass.ghost}>
          <RotateCcw className={`size-3.5 ${checking ? "animate-spin" : ""}`} aria-hidden />
          <span className="hidden sm:inline">{checking ? "Starting…" : "Check again"}</span>
        </button>
        {message && (
          <p role={message.ok ? "status" : "alert"} className={`basis-full px-2 text-sm sm:basis-auto ${message.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
}
