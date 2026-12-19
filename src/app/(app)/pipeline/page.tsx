import Link from "next/link";

import { PipelineIllustration } from "@/components/illustrations";
import { PipelineBoard } from "@/components/PipelineBoard";
import { ErrorBox, PageHero, PageTransition, Reveal, SkeletonList, buttonClass } from "@/components/ui";
import { apiErrorMessage, listJobs } from "@/lib/api";

export const metadata = { title: "Pipeline · Hunt HQ" };

export default function PipelinePage() {
  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHero
          eyebrow="Your pipeline"
          title={
            <>
              Every application, <em className="text-neutral-500">at a glance.</em>
            </>
          }
          illustration={<PipelineIllustration />}
          actions={
            <Link href="/?status=saved" transitionTypes={["nav-tab"]} className={buttonClass.secondary}>
              Saved jobs on the board
            </Link>
          }
        >
          <p>Drag a job to the next column as things move, or use its menu. Replies, interviews and offers feed your weekly report.</p>
        </PageHero>
        <Reveal fallback={<SkeletonList rows={3} />}>
          <Board />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Board() {
  let data;
  try {
    data = await listJobs({ status: "saved,applied", sort: "updated", limit: 200 });
  } catch (err) {
    return <ErrorBox title="Couldn't load your pipeline" message={apiErrorMessage(err)} />;
  }
  return (
    <div className="space-y-2">
      <PipelineBoard jobs={data.jobs} />
      {data.total > data.jobs.length && (
        <p className="text-xs text-neutral-500">
          Showing the {data.jobs.length} most recently updated of {data.total} jobs.
        </p>
      )}
    </div>
  );
}
