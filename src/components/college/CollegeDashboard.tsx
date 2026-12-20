import { ArrowRight, CalendarClock, ExternalLink, Plus, Scale, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { CountUp } from "@/components/CountUp";
import { CampusIllustration } from "@/components/illustrations";
import { Card, EmptyState, ErrorBox, PageHero, SectionTitle, buttonClass } from "@/components/ui";
import { apiErrorMessage, getCollegeProfile, listPrograms } from "@/lib/api";
import { BOARD_COLUMNS, collegeCountryName, daysUntil, deadlineLabel, intakeLabel, levelLabel, todayISO } from "@/lib/college";
import type { CollegeProfile, CollegeProgram } from "@/lib/types";

import { ProgramStatusSelect } from "./ProgramStatusSelect";

/** Days ahead the "Next deadlines" list and the stat look. */
const SOON_DAYS = 30;

/** "Master's in Germany and the UK, fall 2027". */
function goal(p: CollegeProfile) {
  const level = levelLabel(p.target_level);
  const countries = p.target_countries.map((c) => (c === "US" || c === "GB" ? `the ${collegeCountryName(c, true)}` : collegeCountryName(c, true)));
  const where = countries.length > 1 ? `${countries.slice(0, -1).join(", ")} and ${countries.at(-1)}` : countries[0];
  const when = [intakeLabel(p.intake_term).toLowerCase(), p.intake_year].filter(Boolean).join(" ");
  return [level && where ? `${level} in ${where}` : level || where, when].filter(Boolean).join(", ");
}

/** College hunt's home: the shortlist by status, with the next deadlines first. */
export async function CollegeDashboard({ welcome }: { welcome: boolean }) {
  let profile: CollegeProfile, programs: CollegeProgram[];
  try {
    const [p, l] = await Promise.all([getCollegeProfile(), listPrograms()]);
    profile = p.profile;
    programs = l.programs;
  } catch (err) {
    return <ErrorBox title="Couldn't load your shortlist" message={apiErrorMessage(err)} />;
  }
  const today = todayISO();
  const open = programs.filter((p) => p.status === "researching" || p.status === "applying");
  const soon = open.filter((p) => p.deadline && daysUntil(p.deadline, today) >= 0 && daysUntil(p.deadline, today) <= SOON_DAYS);
  const upcoming = open.filter((p) => p.deadline && daysUntil(p.deadline, today) >= 0).slice(0, 4);
  const stats = [
    { label: "Shortlisted", value: programs.length },
    { label: `Due in ${SOON_DAYS} days`, value: soon.length },
    { label: "Submitted", value: programs.filter((p) => p.status === "submitted" || p.status === "waitlisted").length },
    { label: "Admits", value: programs.filter((p) => p.status === "admitted" || p.status === "accepted").length },
  ];
  const admits = stats[3].value;
  const summary = goal(profile);

  return (
    <div className="space-y-8">
      <PageHero
        eyebrow="Your college shortlist"
        title={
          <>
            Every program, <em className="text-neutral-500">every deadline.</em>
          </>
        }
        illustration={<CampusIllustration />}
        actions={
          <>
            <Link href="/college/universities" className={buttonClass.primary}>
              <Search className="size-4" aria-hidden />
              Find universities
            </Link>
            <Link href="/college/universities#own" className={buttonClass.secondary}>
              <Plus className="size-4" aria-hidden />
              Add one yourself
            </Link>
          </>
        }
      >
        <p>
          {summary ? (
            <>
              Looking for: <span className="text-neutral-900 dark:text-neutral-100">{summary}</span>.{" "}
              <Link href="/profile" className="underline underline-offset-4">
                Change
              </Link>
            </>
          ) : (
            "Build a shortlist and keep each program's deadline and status in one place."
          )}
        </p>
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
          {stats.map((st, n) => (
            <div key={st.label} className="anim-rise" style={{ "--i": n + 3 } as CSSProperties}>
              <dt className="text-xs tracking-wide text-neutral-500 uppercase">{st.label}</dt>
              <dd className="font-display text-4xl leading-none text-neutral-900 dark:text-neutral-50">
                <CountUp value={st.value} />
              </dd>
            </div>
          ))}
        </dl>
      </PageHero>

      {welcome && (
        <div role="status" className="anim-pop flex items-start gap-3 rounded-2xl bg-neutral-900 px-5 py-4 text-sm text-neutral-100 dark:bg-neutral-100 dark:text-neutral-900">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-300 dark:text-amber-600" aria-hidden />
          <p>
            <span className="font-display text-lg">You&apos;re all set.</span> Find universities in the countries you chose and add the programs
            you like. Each one gets a deadline, a status and notes.
          </p>
        </div>
      )}

      {admits > 0 && (
        <Link
          href="/college/compare"
          className="anim-rise press flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-5 py-4 text-sm text-emerald-950 hover:border-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
        >
          <Scale className="size-5 shrink-0" aria-hidden />
          <span className="flex-1">
            <span className="font-medium">
              {admits === 1 ? "You have an offer." : `You have ${admits} offers.`}
            </span>{" "}
            Compare what each costs, with your scholarships.
          </span>
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}

      {programs.length === 0 ? (
        <EmptyState title="Your shortlist is empty" illustration={<CampusIllustration />}>
          Search the university directory and add the ones you&apos;re considering.{" "}
          <Link href="/college/universities" className="underline underline-offset-4">
            Find universities
          </Link>
        </EmptyState>
      ) : (
        <>
          {upcoming.length > 0 && (
            <section className="space-y-3">
              <SectionTitle hint="Programs you haven't submitted yet">Next deadlines</SectionTitle>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {upcoming.map((p, n) => {
                  const d = daysUntil(p.deadline, today);
                  return (
                    <li key={p.id} className="anim-rise" style={{ "--i": n } as CSSProperties}>
                      <Link
                        href={`/college/programs/${p.id}`}
                        className="press flex h-full flex-col gap-1 rounded-2xl border border-neutral-200 bg-white/70 p-4 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-600"
                      >
                        <span className={`flex items-center gap-1.5 text-xs font-medium ${d <= 7 ? "text-amber-700 dark:text-amber-400" : "text-neutral-500"}`}>
                          <CalendarClock className="size-3.5" aria-hidden />
                          {deadlineLabel(p.deadline, today)}
                        </span>
                        <span className="font-medium">{p.university}</span>
                        {p.program && <span className="text-sm text-neutral-500">{p.program}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="space-y-3">
            <SectionTitle count={programs.length}>Shortlist</SectionTitle>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {BOARD_COLUMNS.map((col) => {
                const items = programs.filter((p) => col.statuses.includes(p.status));
                return (
                  <section key={col.title} aria-label={col.title} className="space-y-3 rounded-3xl bg-neutral-100/70 p-3 dark:bg-neutral-900/50">
                    <h3 className="flex items-baseline justify-between px-1 text-sm font-medium">
                      {col.title}
                      <span className="text-xs text-neutral-500 tabular-nums">{items.length}</span>
                    </h3>
                    {items.length === 0 ? (
                      <p className="px-1 pb-2 text-xs text-neutral-500">Nothing here yet.</p>
                    ) : (
                      <ul className="space-y-2">
                        {items.map((p, n) => (
                          <li key={p.id}>
                            <ProgramCard program={p} today={today} index={n} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function ProgramCard({ program: p, today, index }: { program: CollegeProgram; today: string; index: number }) {
  const label = [p.program, p.university].filter(Boolean).join(", ");
  const closed = p.status !== "researching" && p.status !== "applying";
  const late = !closed && p.deadline !== "" && daysUntil(p.deadline, today) < 0;
  return (
    <Card className="anim-rise space-y-2 p-3.5" style={{ "--i": index } as CSSProperties}>
      <div>
        <Link href={`/college/programs/${p.id}`} className="font-medium hover:underline">
          {p.university}
        </Link>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {[p.program || "Program not set", levelLabel(p.level)].filter(Boolean).join(" · ")}
        </p>
      </div>
      <p className="text-xs text-neutral-500">
        {collegeCountryName(p.country)}
        {!closed && (
          <>
            {" · "}
            <span className={late ? "text-amber-700 dark:text-amber-400" : undefined}>{p.deadline ? `Deadline ${deadlineLabel(p.deadline, today)}` : "No deadline set"}</span>
          </>
        )}
      </p>
      <div className="flex items-center justify-between gap-2">
        <ProgramStatusSelect id={p.id} status={p.status} label={label} />
        {p.link && (
          <a href={p.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs whitespace-nowrap text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
            Program page
            <ExternalLink className="size-3" aria-hidden />
          </a>
        )}
      </div>
    </Card>
  );
}
