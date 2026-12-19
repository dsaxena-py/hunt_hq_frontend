import { OPTCounter } from "@/components/OPTCounter";
import { PlaneIllustration } from "@/components/illustrations";
import { Card, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { WageLookup } from "@/components/WageLookup";
import { apiErrorMessage, getOPT } from "@/lib/api";

export const metadata = { title: "Visa tools · Hunt HQ" };

export default function VisaPage() {
  return (
    <PageTransition>
      <div className="space-y-10">
        <PageHero
          eyebrow="Visa tools"
          title={
            <>
              Keep your status, <em className="text-neutral-500">know the pay.</em>
            </>
          }
          illustration={<PlaneIllustration />}
        >
          <p>
            Count your OPT unemployment days, see what employers paid on their H-1B filings, and find jobs that skip the
            H-1B lottery. These are estimates to help you plan, not legal advice.
          </p>
        </PageHero>

        <section id="opt" className="scroll-mt-24 space-y-3">
          <SectionTitle hint="Post-completion OPT allows 90 days without work; the STEM extension raises the total to 150.">
            OPT unemployment counter
          </SectionTitle>
          <Reveal fallback={<SkeletonList rows={2} />}>
            <OPT />
          </Reveal>
        </section>

        <section id="salaries" className="scroll-mt-24 space-y-3">
          <SectionTitle hint="From the Department of Labor's public H-1B filings.">H-1B pay by employer</SectionTitle>
          <Card>
            <WageLookup />
          </Card>
        </section>

        <section id="cap-exempt" className="scroll-mt-24 space-y-3">
          <SectionTitle>Cap-exempt employers</SectionTitle>
          <Card className="space-y-3 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            <p>
              Universities, their affiliated nonprofits, and nonprofit or government research organizations can file H-1B
              petitions at any time of year, without the lottery. Some hospitals and research institutes qualify through a
              university affiliation.
            </p>
            <p>
              Jobs marked <span className="font-medium">Cap-exempt</span> either say so in the posting (we show the
              sentence) or come from an employer whose name suggests a university or research institute. A name is only a
              hint: ask the employer before you count on it. Pick <span className="font-medium">Cap-exempt</span> under
              visa on the board to see only these jobs.
            </p>
          </Card>
        </section>

        <p className="text-xs leading-relaxed text-neutral-500">
          Hunt HQ isn&apos;t a law firm and this isn&apos;t immigration advice. Your DSO and the SEVP Portal keep the
          official record of your OPT employment; check your count with them, and talk to an immigration attorney before
          relying on any of this.
        </p>
      </div>
    </PageTransition>
  );
}

async function OPT() {
  let data;
  try {
    data = await getOPT();
  } catch (err) {
    return <ErrorBox title="Couldn't load your OPT details" message={apiErrorMessage(err)} />;
  }
  return <OPTCounter plan={data.plan} result={data.result} />;
}
