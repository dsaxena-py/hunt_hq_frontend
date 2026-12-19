import { Suspense } from "react";

import { AuthShell } from "@/components/AuthShell";
import { UnsubscribeButton } from "@/components/UnsubscribeButton";

// The link's token is in the URL: don't pass it on to other sites.
export const metadata = { title: "Unsubscribe · Hunt HQ", referrer: "no-referrer" as const };

/**
 * The daily email's unsubscribe link. It asks first, because mail scanners
 * open links; the button does it without signing in.
 */
export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return (
    <AuthShell title={<>Stop the <em>daily email?</em></>} subtitle="You'll still find new jobs on your board every 4 hours.">
      <Suspense>
        <View searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function View({ searchParams }: { searchParams: PageProps<"/unsubscribe">["searchParams"] }) {
  const raw = (await searchParams).t;
  return <UnsubscribeButton token={typeof raw === "string" ? raw : ""} />;
}
