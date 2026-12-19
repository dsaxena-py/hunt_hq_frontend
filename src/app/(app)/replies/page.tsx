import { Search } from "lucide-react";

import { RARELY, OFTEN } from "@/components/Fresh";
import { PipelineIllustration } from "@/components/illustrations";
import { Badge, Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SkeletonList, buttonClass, inputClass } from "@/components/ui";
import { apiErrorMessage, listReplyCompanies } from "@/lib/api";
import type { ReplyCompanies } from "@/lib/types";

export const metadata = { title: "Will they reply? · Hunt HQ" };

export default function RepliesPage({ searchParams }: PageProps<"/replies">) {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero
          eyebrow="Will they reply?"
          title={
            <>
              Who answers, <em className="text-neutral-500">and who goes quiet.</em>
            </>
          }
          illustration={<PipelineIllustration />}
        >
          <p>
            How often employers answered applications, counted from what Hunt HQ users recorded. Tell us on each applied
            job whether they replied: the more answers, the better the numbers.
          </p>
        </PageHero>
        <Reveal fallback={<SkeletonList rows={4} />}>
          <Companies searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Companies({ searchParams }: { searchParams: PageProps<"/replies">["searchParams"] }) {
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").slice(0, 100);
  let data: ReplyCompanies;
  try {
    data = await listReplyCompanies(q);
  } catch (err) {
    return <ErrorBox title="Couldn't load reply rates" message={apiErrorMessage(err)} />;
  }
  const list = data.companies ?? [];
  return (
    <div className="space-y-4">
      <form role="search" className="flex flex-wrap gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Company</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Search companies" className={`${inputClass} pl-9`} maxLength={100} />
        </label>
        <button type="submit" className={buttonClass.secondary}>
          Search
        </button>
      </form>
      {list.length === 0 ? (
        <EmptyState title={q ? `No reply numbers for "${q}" yet` : "No reply numbers yet"}>
          A company shows up here once {data.min_people} or more people have recorded at least {data.min_applications}{" "}
          applications to it.
        </EmptyState>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <caption className="sr-only">Reply rates by company</caption>
            <thead className="text-left text-xs tracking-wide text-neutral-500 uppercase">
              <tr className="border-b border-neutral-200/70 dark:border-neutral-800">
                <th scope="col" className="px-4 py-3 font-medium">Company</th>
                <th scope="col" className="px-4 py-3 font-medium">Replied</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Applications</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Interviews</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Usual wait</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {list.map((c) => {
                const rate = c.applications ? c.replies / c.applications : 0;
                return (
                  <tr key={c.company}>
                    <th scope="row" className="px-4 py-3 text-left font-medium text-neutral-900 dark:text-neutral-100">
                      <span className="flex flex-wrap items-center gap-2">
                        {c.company}
                        {rate >= OFTEN && <Badge tone="green">Usually replies</Badge>}
                        {rate < RARELY && <Badge>Rarely replies</Badge>}
                      </span>
                    </th>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-24 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800" aria-hidden>
                          <span className="block h-full rounded-full bg-neutral-800 dark:bg-neutral-200" style={{ width: `${Math.round(rate * 100)}%` }} />
                        </span>
                        <span className="tabular-nums">
                          {Math.round(rate * 100)}% <span className="text-neutral-500">({c.replies})</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{c.applications}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{c.interviews}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{c.median_days !== undefined ? `${c.median_days} days` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
      <p className="text-xs text-neutral-500">
        An application counts once it has an answer or is more than {data.wait_days} days old. Any answer counts as a reply,
        rejections included. Numbers are shown only for companies with {data.min_applications}+ applications from{" "}
        {data.min_people}+ people, and never show who applied.
      </p>
    </div>
  );
}
