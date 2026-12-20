import { Mail, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";

import { removeRecommender } from "@/app/college-doc-actions";
import { ActionButton } from "@/components/ActionButton";
import { AddLetterForm, AddRecommenderForm, EditRecommenderForm, LetterRow } from "@/components/college/LetterForms";
import { PlaneIllustration } from "@/components/illustrations";
import { Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList, buttonClass } from "@/components/ui";
import { apiErrorMessage, getProfile, listLetters, listPrograms } from "@/lib/api";
import { RELATIONS, letterRequestEmail } from "@/lib/college";
import type { Recommender } from "@/lib/types";

export const metadata = { title: "Letters · Hunt HQ" };

export default function LettersPage() {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero eyebrow="Recommendation letters" title={<>Who&apos;s writing <em>for you.</em></>} illustration={<PlaneIllustration />}>
          Keep track of who you&apos;ve asked, for which programs, and what&apos;s still outstanding. Hunt HQ never contacts your
          recommenders: you send each request yourself.
        </PageHero>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Letters />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Letters() {
  let recommenders: Recommender[], programs: { id: number; name: string }[], name: string;
  try {
    const [l, p, me] = await Promise.all([listLetters(), listPrograms(), getProfile()]);
    recommenders = l.recommenders;
    programs = p.programs.map((x) => ({ id: x.id, name: [x.university, x.program].filter(Boolean).join(" · ") }));
    name = [me.profile.first_name, me.profile.last_name].filter(Boolean).join(" ");
  } catch (err) {
    return <ErrorBox title="Couldn't load your letters" message={apiErrorMessage(err)} />;
  }
  const open = recommenders.flatMap((r) => r.letters).filter((l) => l.status !== "submitted" && l.status !== "declined").length;
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <SectionTitle count={recommenders.length} hint={recommenders.length ? `${open} ${open === 1 ? "letter" : "letters"} still to come in.` : undefined}>
          Your recommenders
        </SectionTitle>
        {recommenders.length === 0 ? (
          <EmptyState title="No recommenders yet" illustration={<PlaneIllustration />}>
            Add the professors, supervisors or managers you plan to ask, then the programs each one writes for.
          </EmptyState>
        ) : (
          <ul className="space-y-4">
            {recommenders.map((r, n) => {
              const taken = new Set(r.letters.map((l) => l.program_id));
              const toAsk = r.letters.filter((l) => l.status === "to_ask");
              const email = letterRequestEmail(r, toAsk.length ? toAsk : r.letters, name);
              const mailto = `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;
              return (
                <li key={r.id}>
                  <Card className="anim-rise space-y-4 p-5 sm:p-6" style={{ "--i": Math.min(n, 10) } as CSSProperties}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-2xl">{r.name}</h3>
                        <p className="text-sm text-neutral-500">
                          {[r.title, r.organization, RELATIONS.find((x) => x.value === r.relation)?.label].filter(Boolean).join(" · ") || "No details yet"}
                        </p>
                      </div>
                      {r.letters.length > 0 && (
                        <a href={mailto} className={buttonClass.secondary}>
                          <Mail className="size-4" aria-hidden />
                          Write the request
                        </a>
                      )}
                    </div>
                    {r.letters.length > 0 && (
                      <ul className="divide-y divide-neutral-200/80 border-y border-neutral-200/80 dark:divide-neutral-800 dark:border-neutral-800">
                        {r.letters.map((l) => (
                          <LetterRow key={`${l.id}-${l.updated_at}`} letter={l} />
                        ))}
                      </ul>
                    )}
                    <AddLetterForm recommenderId={r.id} programs={programs.filter((p) => !taken.has(p.id))} />
                    {programs.length === 0 && <p className="text-sm text-neutral-500">Add programs to your shortlist to track letters for them.</p>}
                    <details className="text-sm">
                      <summary className="cursor-pointer text-neutral-600 dark:text-neutral-400">Request email and details</summary>
                      <div className="mt-3 space-y-4">
                        {r.letters.length > 0 && (
                          <pre className="rounded-xl bg-neutral-100 p-4 font-sans text-sm whitespace-pre-wrap dark:bg-neutral-900">{email.body}</pre>
                        )}
                        <EditRecommenderForm r={r} />
                        <ActionButton action={removeRecommender.bind(null, r.id)} variant="danger" pendingText="Removing…" confirm={`Remove ${r.name} and their letters?`}>
                          <Trash2 className="size-4" aria-hidden />
                          Remove {r.name}
                        </ActionButton>
                      </div>
                    </details>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="space-y-3">
        <SectionTitle>Add a recommender</SectionTitle>
        <Card className="p-5 sm:p-6">
          <AddRecommenderForm />
        </Card>
      </section>
    </div>
  );
}
