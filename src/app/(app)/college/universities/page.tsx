import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { OwnProgramForm } from "@/components/college/ProgramForms";
import { LinkProgramForm } from "@/components/college/ProgramRead";
import { CampusIllustration } from "@/components/illustrations";
import { Badge, Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList, buttonClass, inputClass } from "@/components/ui";
import { apiErrorMessage, getCollegeProfile, searchUniversities } from "@/lib/api";
import { COLLEGE_COUNTRIES, collegeCountryName } from "@/lib/college";
import type { CollegeProfile } from "@/lib/types";

export const metadata = { title: "Universities · Hunt HQ" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default function UniversitiesPage({ searchParams }: PageProps<"/college/universities">) {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero eyebrow="Universities" title={<>Find your <em>shortlist.</em></>} illustration={<CampusIllustration />}>
          Search thousands of universities in the US, the UK, Canada, Australia, Germany and India. Open one to see its
          courses, then add the course you want, like an MS in AI at NYU.
        </PageHero>
        <Reveal fallback={<SkeletonList rows={4} />}>
          <Universities searchParams={searchParams} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

const all = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

const pill =
  "inline-flex cursor-pointer items-center rounded-full border border-neutral-200 bg-white/70 px-3.5 py-1.5 text-sm font-medium text-neutral-700 transition-colors select-none hover:border-neutral-400 has-[:checked]:border-neutral-900 has-[:checked]:bg-neutral-900 has-[:checked]:text-neutral-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300 dark:has-[:checked]:border-neutral-100 dark:has-[:checked]:bg-neutral-100 dark:has-[:checked]:text-neutral-900";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

async function Universities({ searchParams }: { searchParams: PageProps<"/college/universities">["searchParams"] }) {
  const sp = await searchParams;
  const q = first(sp.q).trim().slice(0, 100);
  let profile: CollegeProfile;
  try {
    profile = (await getCollegeProfile()).profile;
  } catch (err) {
    return <ErrorBox title="Couldn't load your profile" message={apiErrorMessage(err)} />;
  }
  const mine = profile.target_countries;
  // The first visit uses the profile's countries and fields; after that, what the form sent.
  const submitted = first(sp.s) === "1";
  const codes: string[] = COLLEGE_COUNTRIES.map((c) => c.code);
  const countries = submitted ? all(sp.country).map((c) => c.toUpperCase()).filter((c) => codes.includes(c)) : mine;
  const typed = all(sp.field).map((f) => f.trim().slice(0, 80)).filter(Boolean);
  const fields = (submitted ? typed : profile.target_fields).filter((f, i, a) => a.indexOf(f) === i).slice(0, 5);
  const extra = fields.filter((f) => !profile.target_fields.includes(f));
  const link = first(sp.link).trim().slice(0, 500);

  let results;
  let error = "";
  try {
    ({ universities: results } = await searchUniversities(q, countries, fields));
  } catch (err) {
    error = apiErrorMessage(err);
  }
  const order = [...COLLEGE_COUNTRIES].sort((a, b) => Number(!mine.includes(a.code)) - Number(!mine.includes(b.code)));
  const where = countries.length === 0 || countries.length === codes.length ? "all six countries" : countries.map((c) => collegeCountryName(c)).join(", ");

  return (
    <div className="space-y-8">
      <Card className="space-y-3 p-5 sm:p-6">
        <div>
          <h2 className="font-display text-2xl">Have the program&apos;s page?</h2>
          <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">Paste its link to add it straight to your shortlist.</p>
        </div>
        <LinkProgramForm />
      </Card>

      <form role="search" className="space-y-4" action="/college/universities">
        <input type="hidden" name="s" value="1" />
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-56 flex-1">
            <label htmlFor="q" className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Search
            </label>
            <input id="q" name="q" type="search" defaultValue={q} maxLength={100} placeholder="University name or city: Toronto, Technical University of Munich, …" className={inputClass} />
          </div>
          <button type="submit" className={buttonClass.primary}>
            <Search className="size-4" aria-hidden />
            Search
          </button>
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300">Countries</legend>
          <div className="flex flex-wrap gap-2">
            {order.map((c) => (
              <label key={c.code} className={pill}>
                <input type="checkbox" name="country" value={c.code} defaultChecked={countries.includes(c.code)} className="sr-only" />
                {c.name}
              </label>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">None ticked searches all six.</p>
        </fieldset>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300">Field of study</legend>
          <div className="flex flex-wrap items-center gap-2">
            {[...profile.target_fields, ...extra].map((f) => (
              <label key={f} className={pill}>
                <input type="checkbox" name="field" value={f} defaultChecked={fields.includes(f)} className="sr-only" />
                {f}
              </label>
            ))}
            <input
              name="field"
              aria-label="Another field"
              maxLength={80}
              placeholder={profile.target_fields.length ? "Another field" : "For example Computer Science"}
              className={`${inputClass} w-56`}
            />
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">
            {profile.target_fields.length ? "Your profile's fields are ticked to start. " : ""}Universities with known courses or degrees in these fields come first.
          </p>
        </fieldset>
      </form>

      {error ? (
        <ErrorBox title="Couldn't search" message={error} />
      ) : !results || results.length === 0 ? (
        <EmptyState title="No universities found" illustration={<CampusIllustration />}>
          Try part of the name, the city, or more countries. Not in our list? Add it yourself below.
        </EmptyState>
      ) : (
        <section className="space-y-3">
          <SectionTitle
            hint={`Open a university to see its courses: from the Australian Government's CRICOS register in Australia, read from its own website elsewhere.${q ? "" : " In alphabetical order; search by name or city to narrow it down."}`}
          >
            {q ? `Results for “${q}”` : `Universities in ${where}`}
          </SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((u, n) => (
              <li key={u.id} className="h-full">
                <Link
                  href={`/college/universities/${u.id}${fields.length ? `?${fields.map((f) => `field=${encodeURIComponent(f)}`).join("&")}` : ""}`}
                  transitionTypes={["nav-forward"]}
                  className="group block h-full rounded-3xl focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
                >
                  <Card interactive className="anim-rise flex h-full min-h-44 flex-col p-5" style={{ "--i": Math.min(n, 10) } as CSSProperties}>
                    <p className="line-clamp-2 min-h-12 font-medium leading-6" title={u.name}>
                      {u.name}
                    </p>
                    <p className="mt-1 truncate text-sm text-neutral-500">{[u.state && u.state !== "null" ? u.state : "", collegeCountryName(u.country)].filter(Boolean).join(", ")}</p>
                    {u.website && <p className="truncate text-xs text-neutral-500">{u.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}</p>}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      {u.field_courses > 0 ? (
                        <Badge tone="green">{plural(u.field_courses, "course")} in your fields</Badge>
                      ) : u.field_degrees > 0 ? (
                        <Badge tone="green">Degrees in your fields</Badge>
                      ) : u.courses > 0 ? (
                        <Badge>{plural(u.courses, "course")}</Badge>
                      ) : (
                        <span className="text-xs text-neutral-500">Courses are read when you open it</span>
                      )}
                      <ArrowRight className="size-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </div>
                  </Card>
                </Link>
              </li>
            ))}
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
