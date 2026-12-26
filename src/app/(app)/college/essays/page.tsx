import { FileText } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { NewEssayForm } from "@/components/college/EssayForms";
import { DeskIllustration } from "@/components/illustrations";
import { Badge, Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { apiErrorMessage, listEssays, listPrograms } from "@/lib/api";
import { essayKindLabel } from "@/lib/college";
import type { EssaySummary } from "@/lib/types";

export const metadata = { title: "Essays · Hunt HQ" };

export default function EssaysPage({ searchParams }: PageProps<"/college/essays">) {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero eyebrow="Essays" title={<>Your words, <em>sharpened.</em></>} illustration={<DeskIllustration />}>
          Keep your statements of purpose, personal statements, motivation letters and essays together. The AI reviews what you
          write, or drafts a start from facts you give, and never makes anything up about you.
        </PageHero>
        <Reveal fallback={<SkeletonList rows={4} />}>
          <Essays searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Essays({ searchParams }: { searchParams: PageProps<"/college/essays">["searchParams"] }) {
  const sp = await searchParams;
  const programId = Number(Array.isArray(sp.program) ? sp.program[0] : sp.program) || undefined;
  let essays: EssaySummary[], programs;
  try {
    const [e, p] = await Promise.all([listEssays(), listPrograms()]);
    essays = e.essays;
    programs = p.programs.map((x) => ({ id: x.id, name: [x.university, x.program].filter(Boolean).join(" · ") }));
  } catch (err) {
    return <ErrorBox title="Couldn't load your essays" message={apiErrorMessage(err)} />;
  }
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <SectionTitle count={essays.length}>Your documents</SectionTitle>
        {essays.length === 0 ? (
          <EmptyState title="No essays yet" illustration={<DeskIllustration />}>
            Start one below. You can paste a draft you already have.
          </EmptyState>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {essays.map((e, n) => (
              <li key={e.id}>
                <Link href={`/college/essays/${e.id}`} className="block h-full">
                  <Card interactive className="anim-rise flex h-full items-start gap-3 p-4" style={{ "--i": Math.min(n, 10) } as CSSProperties}>
                    <FileText className="mt-0.5 size-5 shrink-0 text-neutral-400" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{e.title}</p>
                      <p className="text-sm text-neutral-500">
                        {[essayKindLabel(e.kind), e.university ? `${e.university}${e.program ? ` · ${e.program}` : ""}` : "General"].join(" · ")}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {e.words} {e.words === 1 ? "word" : "words"}
                        {e.word_limit > 0 && <> of {e.word_limit}</>}
                      </p>
                    </div>
                    {e.review_status === "ready" && <Badge tone="green">Reviewed</Badge>}
                    {e.review_status === "working" && <Badge pulse tone="blue">Reviewing</Badge>}
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section id="new" className="scroll-mt-24 space-y-3">
        <SectionTitle>Start a new one</SectionTitle>
        <Card className="p-5 sm:p-6">
          <NewEssayForm programs={programs} programId={programId} />
        </Card>
      </section>
    </div>
  );
}
