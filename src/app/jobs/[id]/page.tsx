import Link from "next/link";
import { Suspense } from "react";

import { JobActions } from "@/components/JobCard";
import { Badge, Card, ErrorBox, SkeletonList } from "@/components/ui";
import { ApiError, apiErrorMessage, getJob } from "@/lib/api";
import { atsLabel, formatPosted, formatSalary } from "@/lib/format";

export default function JobPage({ params }: PageProps<"/jobs/[id]">) {
  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
        ← All jobs
      </Link>
      <Suspense fallback={<SkeletonList rows={2} />}>
        <JobDetails params={params} />
      </Suspense>
    </div>
  );
}

async function JobDetails({ params }: { params: PageProps<"/jobs/[id]">["params"] }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return <ErrorBox title="Job not found" message={`"${id}" is not a job id.`} />;

  let job;
  try {
    job = await getJob(num);
  } catch (err) {
    const notFound = err instanceof ApiError && err.status === 404;
    return <ErrorBox title={notFound ? "Job not found" : "Couldn't load this job"} message={apiErrorMessage(err)} />;
  }

  const salary = formatSalary(job);
  const posted = formatPosted(job.posted_at);
  const highlights = Object.entries(job.highlights ?? {}).filter(([, items]) => Array.isArray(items) && items.length);

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-semibold leading-snug">{job.title}</h1>
        <p className="mt-1 text-neutral-600 dark:text-neutral-400">
          {job.company_website ? (
            <a href={job.company_website} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {job.company}
            </a>
          ) : (
            job.company
          )}
          {job.location && ` · ${job.location}`}
          {job.is_remote && !/remote/i.test(job.location ?? "") && " · Remote"}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.apply_route === "auto" ? (
            <Badge tone="green">Auto apply · {atsLabel(job.apply_ats)}</Badge>
          ) : (
            <Badge>Apply yourself · {atsLabel(job.apply_ats)}</Badge>
          )}
          {salary && <Badge tone="blue">{salary}</Badge>}
          {job.employment_type && <Badge>{job.employment_type}</Badge>}
          {posted && <Badge>Posted {posted}</Badge>}
          {job.status !== "new" && <Badge tone={job.status === "skipped" ? "amber" : "green"}>{job.status}</Badge>}
        </div>
        <div className="mt-4">
          <JobActions job={job} />
        </div>
      </Card>

      {highlights.map(([heading, items]) => (
        <Card key={heading}>
          <h2 className="font-medium">{heading}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-700 dark:text-neutral-300">
            {items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </Card>
      ))}

      {job.description && (
        <Card>
          <h2 className="font-medium">Description</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {job.description}
          </p>
        </Card>
      )}

      {job.apply_options && job.apply_options.length > 0 && (
        <Card>
          <h2 className="font-medium">Where to apply</h2>
          <p className="mt-1 text-xs text-neutral-500">
            Every listing found for this job. Some sites list postings from other companies, so check before applying
            anywhere other than the main link.
          </p>
          <ul className="mt-3 divide-y divide-neutral-100 text-sm dark:divide-neutral-800">
            {job.apply_options.map((o) => (
              <li key={o.link} className="flex items-center justify-between gap-3 py-2">
                <a href={o.link} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate hover:underline">
                  {o.publisher || atsLabel(o.ats)}
                </a>
                <span className="flex shrink-0 gap-1">
                  {o.link === job.apply_link && <Badge tone="green">Main link</Badge>}
                  <Badge>{atsLabel(o.ats)}</Badge>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
