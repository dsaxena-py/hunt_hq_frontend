import { ExternalLink, Trash2 } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { removeScholarship } from "@/app/college-plan-actions";
import { ActionButton } from "@/components/ActionButton";
import { AddScholarshipForm, EditScholarshipForm, ScholarshipStatusSelect } from "@/components/college/PlanForms";
import { DoneIllustration } from "@/components/illustrations";
import { Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { apiErrorMessage, listPrograms, listScholarships } from "@/lib/api";
import { deadlineLabel, money, todayISO } from "@/lib/college";
import type { Scholarship } from "@/lib/types";

export const metadata = { title: "Scholarships · Hunt HQ" };

export default function ScholarshipsPage() {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero eyebrow="Scholarships" title={<>Funding, <em>tracked.</em></>} illustration={<DoneIllustration />}>
          Keep the scholarships you&apos;re applying for in one place: amounts, deadlines and where each one stands. We remind you
          before their deadlines, as for programs. Awarded ones count on the compare page.
        </PageHero>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Scholarships />
        </Reveal>
      </div>
    </PageTransition>
  );
}

const OPEN = new Set(["researching", "applying", "submitted"]);

async function Scholarships() {
  let scholarships: Scholarship[], programs: { id: number; name: string }[];
  try {
    const [s, p] = await Promise.all([listScholarships(), listPrograms()]);
    scholarships = s.scholarships;
    programs = p.programs.map((x) => ({ id: x.id, name: [x.university, x.program].filter(Boolean).join(" · ") }));
  } catch (err) {
    return <ErrorBox title="Couldn't load your scholarships" message={apiErrorMessage(err)} />;
  }
  const open = scholarships.filter((s) => OPEN.has(s.status));
  const awarded = scholarships.filter((s) => s.status === "awarded");
  const closed = scholarships.filter((s) => s.status === "rejected");
  const totals = new Map<string, { year: number; total: number }>();
  for (const s of awarded) {
    if (s.amount == null || !s.currency) continue;
    const t = totals.get(s.currency) ?? { year: 0, total: 0 };
    if (s.per === "year") t.year += s.amount;
    else t.total += s.amount;
    totals.set(s.currency, t);
  }
  const today = todayISO();
  return (
    <div className="space-y-8">
      <details className="group" open={scholarships.length === 0}>
        <summary className="cursor-pointer list-none font-display text-2xl marker:hidden">
          <span className="underline-offset-4 group-hover:underline">Add a scholarship</span>
          <span className="ml-2 font-sans text-sm text-neutral-500 group-open:hidden">Show the form</span>
        </summary>
        <Card className="mt-3 p-5 sm:p-6">
          <AddScholarshipForm programs={programs} />
        </Card>
      </details>

      {scholarships.length === 0 ? (
        <EmptyState title="No scholarships yet" illustration={<DoneIllustration />}>
          Add the ones you find on universities&apos; and governments&apos; sites. Tie one to a program to count it when you compare offers.
        </EmptyState>
      ) : (
        <>
          {awarded.length > 0 && totals.size > 0 && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Awarded so far:{" "}
              {[...totals].map(([cur, t]) => [t.year ? `${money(t.year, cur)} a year` : "", t.total ? money(t.total, cur) : ""].filter(Boolean).join(" plus ")).join(", ")}
              .
            </p>
          )}
          <Group title="Open" list={open} programs={programs} today={today} />
          <Group title="Awarded" list={awarded} programs={programs} today={today} />
          <Group title="Not awarded" list={closed} programs={programs} today={today} />
        </>
      )}
    </div>
  );
}

function Group({ title, list, programs, today }: { title: string; list: Scholarship[]; programs: { id: number; name: string }[]; today: string }) {
  if (list.length === 0) return null;
  return (
    <section className="space-y-3">
      <SectionTitle count={list.length}>{title}</SectionTitle>
      <ul className="space-y-3">
        {list.map((s, n) => (
          <li key={s.id}>
            <Card className="anim-rise space-y-3 p-5" style={{ "--i": Math.min(n, 10) } as CSSProperties}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-2xl">{s.name}</h3>
                  <p className="text-sm text-neutral-500">
                    {[s.provider, s.amount != null ? `${money(s.amount, s.currency)}${s.per === "year" ? " a year" : s.per === "total" ? " in total" : ""}` : ""]
                      .filter(Boolean)
                      .join(" · ") || "No details yet"}
                  </p>
                  {s.program_id && (
                    <p className="text-sm">
                      For{" "}
                      <Link href={`/college/programs/${s.program_id}`} className="underline underline-offset-4">
                        {[s.university, s.program].filter(Boolean).join(" · ")}
                      </Link>
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <ScholarshipStatusSelect key={`${s.id}-${s.status}`} id={s.id} status={s.status} name={s.name} />
                  {s.link && (
                    <a href={s.link} target="_blank" rel="noopener noreferrer" className="inline-flex size-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white" aria-label={`Open ${s.name}'s page (new tab)`} title="Open its page">
                      <ExternalLink className="size-4" aria-hidden />
                    </a>
                  )}
                  <ActionButton action={removeScholarship.bind(null, s.id)} variant="icon" label={`Remove ${s.name}`} confirm={`Remove “${s.name}”?`}>
                    <Trash2 className="size-4" aria-hidden />
                  </ActionButton>
                </div>
              </div>
              <p className="text-sm">
                <span className="text-neutral-500">Deadline: </span>
                {s.deadline ? deadlineLabel(s.deadline, today) : "None set"}
              </p>
              {s.notes && <p className="text-sm whitespace-pre-line text-neutral-600 dark:text-neutral-400">{s.notes}</p>}
              <details>
                <summary className="cursor-pointer text-sm text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-400">Edit</summary>
                <div className="mt-4">
                  <EditScholarshipForm s={s} programs={programs} />
                </div>
              </details>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
