import { ExternalLink, Trash2 } from "lucide-react";
import { notFound } from "next/navigation";

import { removeProgram } from "@/app/college-actions";
import { ActionButton } from "@/components/ActionButton";
import { ProgramEditForm } from "@/components/college/ProgramForms";
import { BackLink, Card, ErrorBox, PageTransition, Reveal, SkeletonList } from "@/components/ui";
import { ApiError, apiErrorMessage, listPrograms } from "@/lib/api";
import { collegeCountryName, deadlineLabel, levelLabel, statusLabel } from "@/lib/college";
import type { CollegeProgram } from "@/lib/types";

export const metadata = { title: "Program · Hunt HQ" };

export default function ProgramPage({ params, searchParams }: PageProps<"/college/programs/[id]">) {
  return (
    <PageTransition>
      <div className="space-y-6">
        <BackLink href="/">Shortlist</BackLink>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Program params={params} searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Program({ params, searchParams }: Pick<PageProps<"/college/programs/[id]">, "params" | "searchParams">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const fresh = (await searchParams).new === "1";
  let program: CollegeProgram | undefined;
  try {
    program = (await listPrograms()).programs.find((p) => p.id === id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    return <ErrorBox title="Couldn't load this program" message={apiErrorMessage(err)} />;
  }
  if (!program) notFound();
  const p = program;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">
          {collegeCountryName(p.country)} · {statusLabel(p.status)}
        </p>
        <h1 className="text-4xl leading-[1.05] sm:text-5xl">{p.university}</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          {[p.program || "Program not set yet", levelLabel(p.level)].filter(Boolean).join(" · ")}
          {p.deadline && <> · Deadline {deadlineLabel(p.deadline)}</>}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {p.link && (
            <a href={p.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">
              Program page
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
          {p.website && (
            <a href={p.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
              University website
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </div>
      </header>

      {fresh && (
        <p role="status" className="anim-rise rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          Added to your shortlist. Name the program and add its deadline from the university&apos;s website.
        </p>
      )}

      <Card className="p-5 sm:p-6">
        <ProgramEditForm program={p} />
      </Card>

      <div className="flex justify-end">
        <ActionButton action={removeProgram.bind(null, p.id)} variant="danger" pendingText="Removing…" confirm={`Remove ${p.university} from your shortlist?`}>
          <Trash2 className="size-4" aria-hidden />
          Remove from shortlist
        </ActionButton>
      </div>
    </div>
  );
}
