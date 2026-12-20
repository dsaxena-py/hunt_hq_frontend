import Link from "next/link";

import { PlaneIllustration } from "@/components/illustrations";
import { VisaCard, VisaNotice } from "@/components/college/VisaCard";
import { EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SkeletonList, buttonClass } from "@/components/ui";
import { apiErrorMessage, listVisas } from "@/lib/api";
import { collegeCountryName } from "@/lib/college";

export const metadata = { title: "Visas · Hunt HQ" };

export default function VisasPage() {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero eyebrow="Student visas" title={<>The steps, <em>country by country.</em></>} illustration={<PlaneIllustration />}>
          For each country you&apos;re looking at, the student visa steps with links to the official pages. Tick them off as you go and
          add your own.
        </PageHero>
        <VisaNotice />
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Visas />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Visas() {
  let data;
  try {
    data = await listVisas();
  } catch (err) {
    return <ErrorBox title="Couldn't load the visa steps" message={apiErrorMessage(err)} />;
  }
  return (
    <div className="space-y-6">
      {!data.citizenship && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          <Link href="/profile" className="underline underline-offset-4">
            Add your citizenship
          </Link>{" "}
          to your profile and we&apos;ll point out where you clearly don&apos;t need a student visa.
        </p>
      )}
      {data.countries.length === 0 ? (
        <EmptyState title="No countries yet" illustration={<PlaneIllustration />}>
          Choose the countries you want to study in on your{" "}
          <Link href="/profile" className="underline underline-offset-4">
            profile
          </Link>
          , or add a program to your shortlist.
        </EmptyState>
      ) : (
        <div className="space-y-6">
          {data.countries.map((v, n) => (
            <VisaCard key={v.country} v={v} n={n} />
          ))}
        </div>
      )}
      {data.others.length > 0 && (
        <nav aria-label="Other countries" className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-neutral-500">Other countries:</span>
          {data.others.map((c) => (
            <Link key={c} href={`/college/visas/${c.toLowerCase()}`} className={`${buttonClass.ghost} h-9`}>
              {collegeCountryName(c)}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
