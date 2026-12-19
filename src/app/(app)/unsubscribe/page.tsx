import { Suspense } from "react";

import { AuthShell } from "@/components/AuthShell";
import { UnsubscribeButton } from "@/components/UnsubscribeButton";
import type { EmailList } from "@/lib/types";

// The link's token is in the URL: don't pass it on to other sites.
export const metadata = { title: "Unsubscribe · Hunt HQ", referrer: "no-referrer" as const };

/**
 * The unsubscribe link of the daily and "did they reply?" emails. It asks first, because mail scanners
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
  const list: EmailList = params.list === "checkin" ? "checkin" : "digest";
  return (
    <AuthShell
      title={list === "checkin" ? <>Stop the <em>check-in emails?</em></> : <>Stop the <em>daily email?</em></>}
      subtitle={
        list === "checkin"
          ? "You can still record replies on each job's page."
          : "You'll still find new jobs on your board every 4 hours."
      }
    >
      <UnsubscribeButton token={typeof raw === "string" ? raw : ""} list={list} />
    </AuthShell>
  );
}
