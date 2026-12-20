import type { Metadata } from "next";

import { CollegeCta, CollegeFeatures, CollegeHero, CollegePricing, CollegePromises, CollegeSteps, CountryBand } from "@/components/landing/College";
import { LandingFooter } from "@/components/landing/Closing";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { LandingNav } from "@/components/landing/LandingNav";

export const metadata: Metadata = {
  title: "Hunt HQ for students · Every program, every deadline, one place",
  description:
    "Shortlist university programs in the US, UK, Canada, Australia, Germany and India, keep every deadline, write your essays from your own facts and compare your offers. Free for 14 days.",
};

/** College hunt's landing page, at hunthq.tech/students (see src/proxy.ts). Static. */
export default function StudentsPage() {
  return (
    <LandingMotion>
      <div className="overflow-x-clip">
        <LandingNav onLanding={false} students />
        <main>
          <CollegeHero />
          <CountryBand />
          <CollegeSteps />
          <CollegeFeatures />
          <CollegePromises />
          <CollegePricing />
          <CollegeCta />
        </main>
        <LandingFooter onLanding={false} />
      </div>
    </LandingMotion>
  );
}
