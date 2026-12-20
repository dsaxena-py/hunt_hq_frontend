import { Suspense } from "react";

import { AuthShell } from "@/components/AuthShell";
import { UnsubscribeButton } from "@/components/UnsubscribeButton";
import type { EmailList } from "@/lib/types";

// The link's token is in the URL: don't pass it on to other sites.
export const metadata = { title: "Unsubscribe · Hunt HQ", referrer: "no-referrer" as const };

/**
 * The unsubscribe link of the daily, "did they reply?" and deadline reminder emails. It asks first, because mail scanners
 * open links; the button does it without signing in.
 */
export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return (
    <Suspense>
      <View searchParams={searchParams} />
    </Suspense>
  );
}

async function View({ searchParams }: { searchParams: PageProps<"/unsubscribe">["searchParams"] }) {
  const params = await searchParams;
  const raw = params.t;
  const list: EmailList = params.list === "checkin" || params.list === "deadlines" ? params.list : "digest";
  const copy = {
    digest: { title: <>Stop the <em>daily email?</em></>, subtitle: "You'll still find new jobs on your board every 4 hours." },
    checkin: { title: <>Stop the <em>check-in emails?</em></>, subtitle: "You can still record replies on each job's page." },
    deadlines: { title: <>Stop <em>deadline reminders?</em></>, subtitle: "Your deadlines stay on your shortlist and the Deadlines page." },
  }[list];
  return (
    <AuthShell title={copy.title} subtitle={copy.subtitle}>
      <UnsubscribeButton token={typeof raw === "string" ? raw : ""} list={list} />
    </AuthShell>
  );
}
