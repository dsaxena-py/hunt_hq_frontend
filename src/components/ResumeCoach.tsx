import { FileSearch, FileText, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";

import { checkResume } from "@/app/actions";
import { readOneResumeAgain } from "@/app/(app)/profile/actions";
import { apiErrorMessage, getResumeReview } from "@/lib/api";

import { ActionButton } from "./ActionButton";
import { AutoRefresh } from "./AutoRefresh";
import { SearchIllustration } from "./illustrations";
import { ResumeTailor } from "./ResumeTailor";
import { buttonClass, ErrorBox } from "./ui";

function Shell({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="anim-rise rounded-[28px] border border-neutral-200/80 bg-white/75 p-6 backdrop-blur sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/60">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900">
            <FileText className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-2xl leading-tight">Your resume for this role</h2>
            <p className="text-sm text-neutral-500">The AI compares it with the posting and suggests honest fixes.</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Waiting({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-4 text-center">
      <div className="w-48">
        <SearchIllustration />
      </div>
      <p className="font-display text-2xl">{title}</p>
      <p className="max-w-sm text-sm text-neutral-500">{children}</p>
    </div>
  );
}

/** The resume check on a job page, in whatever state it's in. */
export async function ResumeCoach({ jobId }: { jobId: number }) {
  let data;
  try {
    data = await getResumeReview(jobId);
  } catch (err) {
    return <ErrorBox title="Couldn't load the resume check" message={apiErrorMessage(err)} />;
  }
  const { review, resume } = data;
  const readAgain = resume ? readOneResumeAgain.bind(null, resume.id) : null;

  if (!data.ai_enabled) {
    return (
      <Shell>
        <p className="text-sm text-neutral-500">
          Resume tailoring needs a DeepSeek API key on the server (DEEPSEEK_API_KEY in the backend’s .env).
        </p>
      </Shell>
    );
  }
  if (!resume) {
    return (
      <Shell>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          <Link href="/profile" className="underline underline-offset-4">
            Upload your resume
          </Link>{" "}
          to see how it fits this job.
        </p>
      </Shell>
    );
  }
  if (resume.parse_status === "parsing" || resume.parse_status === "") {
    return (
      <Shell>
        <AutoRefresh active={resume.parse_status === "parsing"} />
        {resume.parse_status === "parsing" ? (
          <Waiting title="Reading your resume…">This takes under a minute, once per upload.</Waiting>
        ) : (
          <ActionButton action={readAgain!} variant="primary" pendingText="Starting…">
            <FileSearch className="size-4" aria-hidden />
            Read my resume
          </ActionButton>
        )}
      </Shell>
    );
  }
  if (resume.parse_status === "failed") {
    return (
      <Shell>
        <ErrorBox title="Your resume couldn't be read" message={resume.parse_error ?? "Try uploading it again."} />
        <div className="mt-3">
          <ActionButton action={readAgain!} pendingText="Starting…">
            <RotateCcw className="size-3.5" aria-hidden />
            Try again
          </ActionButton>
        </div>
      </Shell>
    );
  }

  const check = checkResume.bind(null, jobId);
  if (!review) {
    return (
      <Shell>
        <div className="flex flex-col gap-5 rounded-2xl bg-gradient-to-br from-amber-50 via-neutral-50 to-emerald-50 p-5 sm:flex-row sm:items-center dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950">
          <div className="flex-1 space-y-1">
            <p className="font-medium">See how {resume.file_name} fits this job</p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              You’ll get a fit score, the skills the posting asks for that your resume doesn’t show, and clearer wording
              for your existing bullets. You choose what changes; nothing is made up.
            </p>
          </div>
          <ActionButton action={check} variant="primary" pendingText="Starting…">
            <Sparkles className="size-4" aria-hidden />
            Check my resume
          </ActionButton>
        </div>
      </Shell>
    );
  }
  if (review.status === "analyzing" && data.running) {
    return (
      <Shell>
        <AutoRefresh active />
        <Waiting title="Comparing your resume with this job…">Usually under a minute. You can leave this page.</Waiting>
      </Shell>
    );
  }
  if (review.status !== "ready" || !data.original) {
    return (
      <Shell>
        <ErrorBox title="The check didn't finish" message={review.error || "Run it again."} />
        <div className="mt-3">
          <ActionButton action={check} pendingText="Starting…">
            <RotateCcw className="size-3.5" aria-hidden />
            Try again
          </ActionButton>
        </div>
      </Shell>
    );
  }
  return (
    <Shell
      action={
        <a href={`/jobs/${jobId}/resume`} download className={buttonClass.ghost}>
          Download as is
        </a>
      }
    >
      <ResumeTailor jobId={jobId} review={review} original={data.original} outdated={data.outdated} />
    </Shell>
  );
}
