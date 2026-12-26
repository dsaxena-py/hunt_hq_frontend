import { AlertTriangle, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { removeEssay } from "@/app/college-doc-actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { DraftActions, EssayDetails, EssayEditor, FactsEditor } from "@/components/college/EssayEditor";
import { Badge, BackLink, Card, ErrorBox, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { ApiError, apiErrorMessage, getEssay, listPrograms } from "@/lib/api";
import { essayKindLabel } from "@/lib/college";
import type { CollegeEssay, EssayView, ReviewPoint } from "@/lib/types";

export const metadata = { title: "Essay · Hunt HQ" };

export default function EssayPage({ params }: PageProps<"/college/essays/[id]">) {
  return (
    <PageTransition>
      <div className="space-y-6">
        <BackLink href="/college/essays">Essays</BackLink>
        <Reveal fallback={<SkeletonList rows={4} />}>
          <Essay params={params} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Essay({ params }: Pick<PageProps<"/college/essays/[id]">, "params">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  let view: EssayView | undefined, programs: { id: number; name: string }[] = [];
  let error = "";
  try {
    const [v, p] = await Promise.all([getEssay(id), listPrograms()]);
    view = v;
    programs = p.programs.map((x) => ({ id: x.id, name: [x.university, x.program].filter(Boolean).join(" · ") }));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    error = apiErrorMessage(err);
  }
  if (!view) return <ErrorBox title="Couldn't load this essay" message={error} />;
  const e = view.essay;
  const working = e.review_status === "working" || e.draft_status === "working";

  return (
    <div className="space-y-8">
      <AutoRefresh active={working} intervalMs={2500} maxMs={240_000} />
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">
          {essayKindLabel(e.kind)}
          {e.language === "de" && " · German"}
        </p>
        <h1 className="text-4xl leading-[1.05] sm:text-5xl">{e.title}</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          {view.university && e.program_id ? (
            <Link href={`/college/programs/${e.program_id}`} className="underline underline-offset-4">
              {view.university}
              {view.program && ` · ${view.program}`}
            </Link>
          ) : (
            "Not tied to a program"
          )}
        </p>
        {e.prompt && (
          <blockquote className="mt-3 max-w-3xl border-l-2 border-neutral-300 pl-4 text-sm whitespace-pre-line text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
            {e.prompt}
          </blockquote>
        )}
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Card className="p-4 sm:p-5">
          <EssayEditor essay={e} canHelp={view.can_help} />
        </Card>
        <aside className="space-y-3 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl">Review</h2>
          <Review essay={e} canHelp={view.can_help} />
        </aside>
      </div>

      <section className="space-y-3">
        <SectionTitle hint="List what's true about you, in your own words. The draft uses only these and your profile; anything else is left as [brackets] for you to fill in.">
          First draft from your facts
        </SectionTitle>
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card className="p-5 sm:p-6">
            <FactsEditor essay={e} profileFacts={view.profile_facts} canHelp={view.can_help} />
          </Card>
          <Draft essay={e} />
        </div>
      </section>

      <section className="space-y-3">
        <SectionTitle>Details</SectionTitle>
        <Card className="p-5 sm:p-6">
          <EssayDetails essay={e} programs={programs} />
        </Card>
      </section>

      <div className="flex justify-end">
        <ActionButton action={removeEssay.bind(null, e.id)} variant="danger" pendingText="Deleting…" confirm={`Delete “${e.title}”? This can't be undone.`}>
          <Trash2 className="size-4" aria-hidden />
          Delete
        </ActionButton>
      </div>
    </div>
  );
}

function Quote({ children }: { children: string }) {
  return <blockquote className="border-l-2 border-amber-400/70 pl-3 text-sm text-neutral-600 italic dark:text-neutral-400">“{children}”</blockquote>;
}

function Point({ p }: { p: ReviewPoint }) {
  return (
    <li className="space-y-1.5 py-3">
      {p.quote && <Quote>{p.quote}</Quote>}
      <p className="text-sm">{p.comment}</p>
      {p.suggestion && <p className="text-sm text-neutral-600 dark:text-neutral-400">→ {p.suggestion}</p>}
    </li>
  );
}

const STRUCTURE_TONE = { ok: "green", weak: "amber", missing: "neutral" } as const;

function Review({ essay: e, canHelp }: { essay: CollegeEssay; canHelp: boolean }) {
  if (e.review_status === "working") {
    return (
      <Card className="flex items-center gap-3 p-5 text-sm">
        <span className="size-4 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent" aria-hidden />
        <span role="status">The AI is reading your text…</span>
      </Card>
    );
  }
  if (e.review_status === "failed") {
    return (
      <Card className="p-5">
        <p role="alert" className="flex items-start gap-2 text-sm text-red-700 dark:text-red-400">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {e.review_error || "The review didn't finish."} Use &ldquo;Review my text&rdquo; to try again.
        </p>
      </Card>
    );
  }
  if (e.review_status !== "ready") {
    return (
      <Card className="p-5 text-sm text-neutral-600 dark:text-neutral-400">
        {canHelp
          ? "When you have a draft, ask for a review. The AI points to the exact sentences that need work and says why; it never adds facts about you."
          : "Reviews aren't available right now."}
      </Card>
    );
  }
  const r = e.review;
  return (
    <Card className="space-y-4 p-5">
      {e.review_stale && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
          You&apos;ve changed the text since this review. Review again to see feedback on the new version.
        </p>
      )}
      {r.summary && <p className="text-sm leading-relaxed">{r.summary}</p>}
      {!!r.structure?.length && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Parts a reader expects">
          {r.structure.map((s) => (
            <li key={s.item} title={s.note}>
              <Badge tone={STRUCTURE_TONE[s.status]}>
                {s.item}: {s.status === "ok" ? "there" : s.status}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      {!!r.issues?.length && (
        <div>
          <h3 className="text-sm font-medium">To work on ({r.issues.length})</h3>
          <ul className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
            {r.issues.map((p, i) => (
              <Point key={i} p={p} />
            ))}
          </ul>
        </div>
      )}
      {!!r.strengths?.length && (
        <div>
          <h3 className="text-sm font-medium">What works</h3>
          <ul className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
            {r.strengths.map((p, i) => (
              <Point key={i} p={p} />
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs text-neutral-500">
        Reviewed {e.reviewed_at && new Date(e.reviewed_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })} at {r.words ?? 0} words.
        Feedback is a suggestion; you decide what to change.
      </p>
    </Card>
  );
}

function Draft({ essay: e }: { essay: CollegeEssay }) {
  if (e.draft_status === "working") {
    return (
      <Card className="flex items-center gap-3 p-5 text-sm">
        <span className="size-4 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent" aria-hidden />
        <span role="status">Writing a first draft from your facts…</span>
      </Card>
    );
  }
  if (e.draft_status === "failed") {
    return (
      <Card className="p-5">
        <p role="alert" className="flex items-start gap-2 text-sm text-red-700 dark:text-red-400">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {e.draft_error || "The draft didn't finish."}
        </p>
      </Card>
    );
  }
  const paragraphs = e.draft.paragraphs ?? [];
  if (e.draft_status !== "ready" || paragraphs.length === 0) {
    return (
      <Card className="p-5 text-sm text-neutral-600 dark:text-neutral-400">
        {e.draft_status === "ready"
          ? "The draft came back without anything we could tie to your facts. Add more facts and try again."
          : "Your draft will appear here. It's a starting point: rewrite it in your own voice before you send it."}
      </Card>
    );
  }
  const text = paragraphs.map((p) => p.text).join("\n\n");
  return (
    <Card className="space-y-4 p-5">
      <div className="space-y-3 font-serif text-[1.02rem] leading-7">
        {paragraphs.map((p, i) => (
          <div key={i} className="group">
            <p>{p.text}</p>
            <p className="mt-1 font-sans text-xs text-neutral-500">Uses {p.uses.join(", ")}</p>
          </div>
        ))}
      </div>
      {!!e.draft.missing?.length && (
        <div className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
          <p className="font-medium">Still needs from you</p>
          <ul className="mt-1 list-disc pl-5">
            {e.draft.missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs text-neutral-500">
        {e.draft.words ?? 0} words. Admissions teams want your voice: treat this as a start, check every sentence is true, and
        follow each university&apos;s rules on AI help.
      </p>
      <DraftActions essayId={e.id} draft={text} hasText={e.text.trim() !== ""} />
    </Card>
  );
}
