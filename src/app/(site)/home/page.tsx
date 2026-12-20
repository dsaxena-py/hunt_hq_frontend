import type { Metadata } from "next";

import { Features } from "@/components/landing/Features";
import { DayScroller } from "@/components/landing/DayScroller";
import { FinalCta, LandingFooter, Pricing, Promises } from "@/components/landing/Closing";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks, SourceMarquee } from "@/components/landing/HowItWorks";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { LandingNav } from "@/components/landing/LandingNav";
import { EXTENSION } from "@/lib/features";

export const metadata: Metadata = {
  title: "Hunt HQ · Wake up to jobs already lined up",
  description:
    `Fresh matching jobs every 4 hours, a tailored resume for each one and ${EXTENSION ? "applications ready to approve" : "application answers drafted for you"}. Free for 14 days.`,
};

/** The public landing page, shown at hunthq.tech (see src/proxy.ts). */
export default function LandingPage() {
  return (
    <LandingMotion>
      <div className="overflow-x-clip">
        <LandingNav />
        <main>
          <Hero />
          <SourceMarquee />
          <HowItWorks />
          <Features />
          <DayScroller />
          <Promises />
          <Pricing />
          <FinalCta />
        </main>
        <LandingFooter />
      </div>
    </LandingMotion>
  );
}
