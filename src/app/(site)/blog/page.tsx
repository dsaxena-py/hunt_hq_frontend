import type { Metadata } from "next";

import { BlogIndex } from "@/components/blog/BlogIndex";
import { FinalCta, LandingFooter } from "@/components/landing/Closing";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { LandingNav } from "@/components/landing/LandingNav";

export const metadata: Metadata = {
  title: "Blog · Hunt HQ",
  description: "Practical advice on resumes, applications, visas and interviews, from the team behind Hunt HQ.",
};

/** The blog's index, at hunthq.tech/blog (see src/proxy.ts). Static: posts live in src/lib/blog.ts. */
export default function BlogPage() {
  return (
    <LandingMotion>
      <div className="overflow-x-clip">
        <LandingNav onLanding={false} />
        <main>
          <BlogIndex />
          <FinalCta />
        </main>
        <LandingFooter onLanding={false} />
      </div>
    </LandingMotion>
  );
}
