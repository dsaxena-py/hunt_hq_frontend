import { ExternalLink, Search } from "lucide-react";
import type { CSSProperties } from "react";

import { shortlistUniversity } from "@/app/college-actions";
import { ActionButton } from "@/components/ActionButton";
import { OwnProgramForm } from "@/components/college/ProgramForms";
import { LinkProgramForm } from "@/components/college/ProgramRead";
import { CampusIllustration } from "@/components/illustrations";
import { Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList, buttonClass, inputClass } from "@/components/ui";
import { apiErrorMessage, getCollegeProfile, listPrograms, searchUniversities } from "@/lib/api";
import { COLLEGE_COUNTRIES, collegeCountryName } from "@/lib/college";
import type { CollegeProfile } from "@/lib/types";

export const metadata = { title: "Universities · Hunt HQ" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default function UniversitiesPage({ searchParams }: PageProps<"/college/universities">) {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero eyebrow="Universities" title={<>Find your <em>shortlist.</em></>} illustration={<CampusIllustration />}>
          Search thousands of universities in the US, the UK, Canada,
          Australia, Germany and India by name or city. Add the ones you like, then name the program and its deadline.
        </PageHero>
        <Reveal fallback={<SkeletonList rows={4} />}>
          <Universities searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Universities({ searchParams }: { searchParams: PageProps<"/college/universities">["searchParams"] }) {
  const sp = await searchParams;
  const q = first(sp.q).trim().slice(0, 100);
  let profile: CollegeProfile;
  let shortlisted: Set<number>;
  try {
    const [p, l] = await Promise.all([getCollegeProfile(), listPrograms()]);
    profile = p.profile;
    shortlisted = new Set(l.programs.map((x) => x.university_id).filter((x): x is number => x !== null));
  } catch (err) {
    return <ErrorBox title="Couldn't load your profile" message={apiErrorMessage(err)} />;
  }
  const mine = profile.target_countries;
  const countryParam = first(sp.country).toUpperCase();
  // The first visit searches the student's first country; "any" means all six.
  const country = countryParam === "ANY" ? "" : COLLEGE_COUNTRIES.some((c) => c.code === countryParam) ? countryParam : (mine[0] ?? "");
  const searched = q !== "" || country !== "";
  const link = first(sp.link).trim().slice(0, 500);

  let results;
  let error = "";
  if (searched) {
    try {
      ({ universities: results } = await searchUniversities(q, country));
    } catch (err) {
      error = apiErrorMessage(err);
    }
  }
  const order = [...COLLEGE_COUNTRIES].sort((a, b) => Number(!mine.includes(a.code)) - Number(!mine.includes(b.code)));

  return (
    <div className="space-y-8">
      <Card className="space-y-3 p-5 sm:p-6">
        <div>
          <h2 className="font-display text-2xl">Have the program&apos;s page?</h2>
          <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">Paste its link to add it straight to your shortlist.</p>
        </div>
        <LinkProgramForm />
      </Card>

      <form role="search" className="flex flex-wrap items-end gap-2" action="/college/universities">
        <div className="min-w-56 flex-1">
          <label htmlFor="q" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Name or city
          </label>
          <input id="q" name="q" type="search" defaultValue={q} maxLength={100} placeholder="Toronto, Technical University of Munich, …" className={inputClass} />
        </div>
        <div className="w-48">
          <label htmlFor="country" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Country
          </label>
          <select id="country" name="country" defaultValue={country || "ANY"} className={inputClass}>
            <option value="ANY">All six countries</option>
            {order.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={buttonClass.primary}>
          <Search className="size-4" aria-hidden />
          Search
        </button>
      </form>

      {error ? (
        <ErrorBox title="Couldn't search" message={error} />
      ) : !results ? null : results.length === 0 ? (
        <EmptyState title="No universities found" illustration={<CampusIllustration />}>
          Try part of the name, or the city. Not in our list? Add it yourself below.
        </EmptyState>
      ) : (
        <section className="space-y-3">
          <SectionTitle hint={q ? undefined : "In alphabetical order. Search by name or city to narrow it down."}>
            {q ? `Results for “${q}”` : `Universities in ${collegeCountryName(country)}`}
          </SectionTitle>
          <ul className="grid gap-3 md:grid-cols-2">
            {results.map((u, n) => {
              const added = shortlisted.has(u.id);
              return (
                <li key={u.id}>
                  <Card className="anim-rise flex items-start justify-between gap-3 p-4" style={{ "--i": Math.min(n, 10) } as CSSProperties}>
                    <div className="min-w-0">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-sm text-neutral-500">{[u.state, collegeCountryName(u.country)].filter(Boolean).join(", ")}</p>
                      {u.website && (
                        <a
                          href={u.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                        >
                          {u.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                          <ExternalLink className="size-3" aria-hidden />
                        </a>
                      )}
                    </div>
                    <ActionButton action={shortlistUniversity.bind(null, u.id, profile.target_level)} pendingText="Adding…" variant={added ? "ghost" : "secondary"}>
                      {added ? "Add another program" : "Add"}
                    </ActionButton>
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section id="own" className="scroll-mt-24 space-y-3">
        <SectionTitle hint="Our list comes from a public directory and can miss some, especially newer or specialist schools.">
          Add a university yourself
        </SectionTitle>
        {link && (
          <p role="status" className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
            We couldn&apos;t tell which university that link belongs to. Search for it above, or add it here: the link is filled in.
          </p>
        )}
        <Card className="p-5 sm:p-6">
          <OwnProgramForm countries={mine} level={profile.target_level} link={link} />
        </Card>
      </section>
    </div>
  );
}
