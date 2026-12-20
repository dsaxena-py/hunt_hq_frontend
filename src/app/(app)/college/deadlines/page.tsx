import { CalendarClock } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { CampusIllustration } from "@/components/illustrations";
import { Badge, Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList, buttonClass } from "@/components/ui";
import { apiErrorMessage, listPrograms, listScholarships } from "@/lib/api";
import { daysUntil, deadlineLabel, statusLabel, todayISO } from "@/lib/college";
import type { CollegeProgram, Scholarship } from "@/lib/types";

export const metadata = { title: "Deadlines · Hunt HQ" };

/** Shortlist statuses whose deadlines still matter. */
const OPEN = new Set(["researching", "applying"]);

export default function DeadlinesPage() {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero eyebrow="Deadlines" title={<>What&apos;s due, <em>in order.</em></>} illustration={<CampusIllustration />}>
          Every deadline on your shortlist, your scholarships&apos; deadlines and the dates to answer offers by, soonest first. We
          email you 14, 7 and 2 days before each one you track (turn it off on your profile).
        </PageHero>
        <Reveal fallback={<SkeletonList rows={4} />}>
          <Deadlines />
        </Reveal>
      </div>
    </PageTransition>
  );
}

interface Row {
  key: string;
  href: string;
  title: string;
  detail: string;
  date: string;
  /** A badge: "Other round", "Scholarship", "Reply to offer". */
  tag: string;
}

async function Deadlines() {
  let programs: CollegeProgram[], scholarships: Scholarship[];
  try {
    [{ programs }, { scholarships }] = await Promise.all([listPrograms(), listScholarships()]);
  } catch (err) {
    return <ErrorBox title="Couldn't load your deadlines" message={apiErrorMessage(err)} />;
  }
  const today = todayISO();
  const rows: Row[] = [];
  const name = (p: CollegeProgram) => ({ href: `/college/programs/${p.id}`, title: p.university });
  for (const p of programs.filter((x) => OPEN.has(x.status))) {
    if (p.deadline) rows.push({ key: `p${p.id}-${p.deadline}`, ...name(p), detail: [p.program, statusLabel(p.status)].filter(Boolean).join(" · "), date: p.deadline, tag: "" });
    // Other rounds the page lists (only once its details are confirmed).
    if (!p.confirmed_at) continue;
    for (const d of p.details.deadlines ?? []) {
      if (d.date && d.date !== p.deadline && !rows.some((r) => r.key === `p${p.id}-${d.date}`)) {
        rows.push({ key: `p${p.id}-${d.date}`, ...name(p), detail: [p.program, d.label, statusLabel(p.status)].filter(Boolean).join(" · "), date: d.date, tag: "Other round" });
      }
    }
  }
  for (const p of programs.filter((x) => x.status === "admitted" && x.reply_by)) {
    rows.push({ key: `r${p.id}`, ...name(p), detail: [p.program, "Answer the offer"].filter(Boolean).join(" · "), date: p.reply_by, tag: "Offer" });
  }
  for (const s of scholarships.filter((x) => (x.status === "researching" || x.status === "applying") && x.deadline)) {
    rows.push({ key: `s${s.id}`, href: "/college/scholarships", title: s.name, detail: [s.provider, s.university].filter(Boolean).join(" · "), date: s.deadline, tag: "Scholarship" });
  }
  rows.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
  const upcoming = rows.filter((r) => daysUntil(r.date, today) >= 0);
  const passed = rows.filter((r) => daysUntil(r.date, today) < 0).reverse();
  const undated = programs.filter((p) => OPEN.has(p.status) && !p.deadline);

  if (rows.length === 0) {
    return (
      <EmptyState title="No deadlines yet" illustration={<CampusIllustration />}>
        Add a deadline to a program on your{" "}
        <Link href="/" className="underline underline-offset-4">
          shortlist
        </Link>
        , or have its page read and confirm the dates it gives.
      </EmptyState>
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <SectionTitle count={upcoming.length}>Coming up</SectionTitle>
        {upcoming.length === 0 ? (
          <p className="text-sm text-neutral-500">Nothing coming up.</p>
        ) : (
          <List rows={upcoming} today={today} />
        )}
      </section>
      {undated.length > 0 && (
        <section className="space-y-3">
          <SectionTitle hint="Programs you're researching or applying to without a deadline.">No deadline set</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {undated.map((p) => (
              <li key={p.id}>
                <Link href={`/college/programs/${p.id}`} className={buttonClass.ghost}>
                  {p.university}
                  {p.program && <span className="text-neutral-500"> · {p.program}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {passed.length > 0 && (
        <section className="space-y-3">
          <SectionTitle count={passed.length}>Passed</SectionTitle>
          <List rows={passed} today={today} />
        </section>
      )}
    </div>
  );
}

function List({ rows, today }: { rows: Row[]; today: string }) {
  return (
    <ul className="space-y-2">
      {rows.map((r, n) => {
        const days = daysUntil(r.date, today);
        return (
          <li key={r.key}>
            <Link href={r.href} className="block">
              <Card interactive className="anim-rise flex flex-wrap items-center gap-x-4 gap-y-1 p-4" style={{ "--i": Math.min(n, 10) } as CSSProperties}>
                <CalendarClock className={`size-5 shrink-0 ${days >= 0 && days <= 14 ? "text-amber-600" : "text-neutral-400"}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{r.title}</p>
                  {r.detail && <p className="text-sm text-neutral-500">{r.detail}</p>}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {r.tag && <Badge tone={r.tag === "Offer" ? "green" : r.tag === "Scholarship" ? "blue" : "neutral"}>{r.tag}</Badge>}
                  <span className={days >= 0 && days <= 7 ? "font-medium text-amber-700 dark:text-amber-400" : ""}>{deadlineLabel(r.date, today)}</span>
                </div>
              </Card>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
