import { ExtensionIllustration } from "@/components/illustrations";
import { ExtensionSetup } from "@/components/ExtensionSetup";
import { ProfileCompletion } from "@/components/ProfileCompletion";
import { ErrorBox, PageHero, PageTransition, Reveal, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getExtensionStatus, getProfile } from "@/lib/api";
import { EXTENSION } from "@/lib/features";
import { notFound } from "next/navigation";

export const metadata = { title: "Extension · Hunt HQ" };

export default function ExtensionPage() {
  if (!EXTENSION) notFound();
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHero
          eyebrow="Auto apply"
          title={
            <>
              Let your browser <em>send them.</em>
            </>
          }
          illustration={<ExtensionIllustration />}
        >
          The Hunt HQ extension opens each approved application, fills it in from your profile, attaches your resume and
          sends it, with a countdown you can stop. It works on Greenhouse, Lever and Ashby forms.
        </PageHero>
        <Reveal fallback={<SkeletonList rows={2} />}>
          <ExtensionView />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function ExtensionView() {
  let status, profile;
  try {
    [status, profile] = await Promise.all([getExtensionStatus(), getProfile()]);
  } catch (err) {
    return <ErrorBox title="Couldn't load the extension status" message={apiErrorMessage(err)} />;
  }
  return (
    <div className="space-y-5">
      <ProfileCompletion completion={profile.completion} compact />
      <ExtensionSetup connected={status.connected} lastUsedAt={status.last_used_at} />
    </div>
  );
}
