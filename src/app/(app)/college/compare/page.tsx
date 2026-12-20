import Link from "next/link";
import type { ReactNode } from "react";

import { ComparePicker } from "@/components/college/PlanForms";
import { CampusIllustration } from "@/components/illustrations";
import { Badge, Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { apiErrorMessage, compareOffers } from "@/lib/api";
import { MISSING_COST_LABELS, collegeCountryName, deadlineLabel, levelLabel, money, monthsLabel, statusLabel, todayISO } from "@/lib/college";
import type { CompareRow } from "@/lib/types";

export const metadata = { title: "Compare offers · Hunt HQ" };

export default function ComparePage({ searchParams }: PageProps<"/college/compare">) {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero eyebrow="Compare" title={<>Your offers, <em>side by side.</em></>} illustration={<CampusIllustration />}>
          What each program costs for its whole length, by the numbers you enter, minus the scholarships it has awarded you. Costs
          stay in each program&apos;s own currency: we don&apos;t convert them.
        </PageHero>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Compare searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Compare({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).ids;
  const ids = (typeof raw === "string" ? raw : "")
    .split(",")
    .map((x) => Number.parseInt(x, 10))
    .filter((x) => Number.isInteger(x) && x > 0);
  let data;
  try {
    data = await compareOffers(ids);
  } catch (err) {
    return <ErrorBox title="Couldn't load your offers" message={apiErrorMessage(err)} />;
  }
  const rows = data.programs;
  const all = [
    ...rows.map((r) => ({ id: r.program.id, name: [r.program.university, r.program.program].filter(Boolean).join(" · "), status: statusLabel(r.program.status) })),
    ...data.others.map((o) => ({ id: o.id, name: [o.university, o.program].filter(Boolean).join(" · "), status: statusLabel(o.status) })),
  ];
  return (
    <div className="space-y-8">
      {rows.length === 0 ? (
        <EmptyState title="Nothing to compare yet" illustration={<CampusIllustration />}>
          Programs you&apos;re admitted to show up here. Set a program&apos;s status to Admitted on your{" "}
          <Link href="/" className="underline underline-offset-4">
            shortlist
          </Link>
          , or pick any programs below.
        </EmptyState>
      ) : (
        <Table rows={rows} />
      )}
      {all.length > 0 && (
        <section className="space-y-3">
          <SectionTitle>Choose programs</SectionTitle>
          <ComparePicker key={rows.map((r) => r.program.id).join(",")} programs={all} chosen={rows.map((r) => r.program.id)} max={data.max} />
        </section>
      )}
    </div>
  );
}

function Table({ rows }: { rows: CompareRow[] }) {
  const today = todayISO();
  // The lowest net cost, only among programs in one currency.
  const currencies = new Set(rows.map((r) => r.offer.currency));
  const nets = rows.filter((r) => r.offer.net != null).map((r) => r.offer.net!);
  const lowest = currencies.size === 1 && nets.length > 1 && nets.length === rows.length ? Math.min(...nets) : null;
  const line: { label: string; cell: (r: CompareRow) => ReactNode }[] = [
    { label: "Status", cell: (r) => statusLabel(r.program.status) },
    { label: "Country", cell: (r) => collegeCountryName(r.program.country) },
    { label: "Level", cell: (r) => levelLabel(r.program.level) || "—" },
    { label: "Length", cell: (r) => monthsLabel(r.program.duration_months) || "—" },
    { label: "Tuition a year", cell: (r) => money(r.program.tuition_year, r.program.cost_currency) || "—" },
    { label: "Living costs a year", cell: (r) => money(r.program.living_year, r.program.cost_currency) || "—" },
    { label: "Tuition in total", cell: (r) => money(r.offer.tuition, r.offer.currency) || "—" },
    { label: "Living costs in total", cell: (r) => money(r.offer.living, r.offer.currency) || "—" },
    {
      label: "Scholarships awarded",
      cell: (r) => (
        <div className="space-y-1">
          <p>{r.offer.funding ? `− ${money(r.offer.funding, r.offer.currency)}` : "—"}</p>
          {r.offer.other.length > 0 && (
            <p className="text-xs text-neutral-500">
              Not counted: {r.scholarships.filter((s) => r.offer.other.includes(s.id)).map((s) => s.name).join(", ")} (another currency, no amount, or no length)
            </p>
          )}
        </div>
      ),
    },
    {
      label: "Net cost",
      cell: (r) =>
        r.offer.net != null ? (
          <div className="space-y-1">
            <p className="font-display text-2xl">{money(r.offer.net, r.offer.currency)}</p>
            {lowest != null && r.offer.net === lowest && (
              <Badge tone="green" dot>
                Lowest
              </Badge>
            )}
          </div>
        ) : (
          <p className="text-sm text-neutral-500">Add {r.offer.missing.map((m) => MISSING_COST_LABELS[m] ?? m).join(", ")}</p>
        ),
    },
    { label: "Reply by", cell: (r) => (r.program.reply_by ? deadlineLabel(r.program.reply_by, today) : "—") },
    { label: "Teaching language", cell: (r) => (r.program.confirmed_at && r.program.details.language?.value) || "—" },
  ];
  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        <caption className="sr-only">Offers compared</caption>
        <thead>
          <tr className="border-b border-neutral-200/80 dark:border-neutral-800">
            <td className="w-44 p-4" />
            {rows.map((r) => (
              <th key={r.program.id} scope="col" className="p-4 text-left align-top font-normal">
                <Link href={`/college/programs/${r.program.id}`} className="font-medium underline-offset-4 hover:underline">
                  {r.program.university}
                </Link>
                {r.program.program && <p className="text-neutral-500">{r.program.program}</p>}
                <Link href={`/college/programs/${r.program.id}#costs`} className="mt-1 inline-block text-xs text-neutral-500 underline underline-offset-4">
                  Edit costs
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {line.map((l) => (
            <tr key={l.label} className="border-b border-neutral-200/60 last:border-0 dark:border-neutral-800/70">
              <th scope="row" className="p-4 text-left align-top font-medium text-neutral-600 dark:text-neutral-400">
                {l.label}
              </th>
              {rows.map((r) => (
                <td key={r.program.id} className="p-4 align-top tabular-nums">
                  {l.cell(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
