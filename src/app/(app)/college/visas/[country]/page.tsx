import { notFound } from "next/navigation";

import { VisaCard, VisaNotice } from "@/components/college/VisaCard";
import { BackLink, ErrorBox, PageTransition, Reveal, SkeletonList } from "@/components/ui";
import { ApiError, apiErrorMessage, getVisa } from "@/lib/api";
import { COLLEGE_COUNTRIES, collegeCountryName } from "@/lib/college";

export async function generateMetadata({ params }: PageProps<"/college/visas/[country]">) {
  const { country } = await params;
  return { title: `Student visa: ${collegeCountryName(country.toUpperCase())} · Hunt HQ` };
}

export default function VisaCountryPage({ params }: PageProps<"/college/visas/[country]">) {
  return (
    <PageTransition>
      <div className="space-y-6">
        <BackLink href="/college/visas">All visas</BackLink>
        <VisaNotice />
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Country params={params} />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Country({ params }: { params: Promise<{ country: string }> }) {
  const country = (await params).country.toUpperCase();
  if (!COLLEGE_COUNTRIES.some((c) => c.code === country)) notFound();
  let data;
  try {
    data = await getVisa(country);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    return <ErrorBox title="Couldn't load the visa steps" message={apiErrorMessage(err)} />;
  }
  return <VisaCard v={data.visa} />;
}
