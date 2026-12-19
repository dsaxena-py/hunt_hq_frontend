import { Suspense } from "react";

import { AuthShell } from "@/components/AuthShell";
import { ReplyConfirm } from "@/components/ReplyConfirm";
import { ApiError, apiErrorMessage, getReplyInfo } from "@/lib/api";
import type { ReplyAnswer } from "@/lib/types";

// The link's token is in the URL: don't pass it on to other sites.
export const metadata = { title: "Did they reply? · Hunt HQ", referrer: "no-referrer" as const };

const answers: ReplyAnswer[] = ["replied", "interview", "offer", "rejected", "no_reply"];

/**
 * Where the "did they reply?" email's buttons land. It shows the job and asks
 * to confirm, because mail scanners open links; no sign-in needed.
 */
export default function ReplyPage({ searchParams }: PageProps<"/reply">) {
  return (
    <AuthShell title={<>Did they <em>reply?</em></>} subtitle="Your answer updates the job on your pipeline.">
      <Suspense>
        <View searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function View({ searchParams }: { searchParams: PageProps<"/reply">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 64) : "");
  const link = { u: one(sp.u), j: one(sp.j), t: one(sp.t) };
  const picked = answers.find((a) => a === sp.a) ?? null;
  let info;
  try {
    info = await getReplyInfo(link);
  } catch (err) {
    const message =
      err instanceof ApiError && (err.status === 404 || err.status === 400)
        ? "This link isn't valid anymore. You can record replies on the job's page in Hunt HQ."
        : apiErrorMessage(err);
    return (
      <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
        {message}
      </p>
    );
  }
  return <ReplyConfirm link={link} info={info} picked={picked} />;
}
