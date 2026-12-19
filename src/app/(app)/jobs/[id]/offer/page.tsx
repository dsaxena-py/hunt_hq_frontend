import { Handshake, Lightbulb, MessageSquareText, Trash2, TriangleAlert } from "lucide-react";

import { deleteOffer } from "@/app/feature-actions";
import { ActionButton } from "@/components/ActionButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { CopyText, OfferForm, OfferResultForm, PlanButton } from "@/components/OfferCopilot";
import { BackLink, Badge, Card, ErrorBox, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { ApiError, apiErrorMessage, getJob, getOffer } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { Benchmark, Job, Offer, OfferPlan, OfferState } from "@/lib/types";

export const metadata = { title: "Offer copilot · Hunt HQ" };

type Props = PageProps<"/jobs/[id]/offer">;

export default function OfferPage({ params }: Props) {
  return (
    <PageTransition>
      <Reveal fallback={<SkeletonList rows={3} />}>
        <Copilot params={params} />
      </Reveal>
    </PageTransition>
  );
}

async function Copilot({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return <ErrorBox title="Job not found" message={`"${id}" is not a job id.`} />;
  let job: Job, state: OfferState;
  try {
    [job, state] = await Promise.all([getJob(num), getOffer(num)]);
  } catch (err) {
    const notFound = err instanceof ApiError && err.status === 404;
    return <ErrorBox title={notFound ? "Job not found" : "Couldn't load the offer"} message={apiErrorMessage(err)} />;
  }
  const { offer } = state;
  const benchmarks = state.benchmarks ?? [];
  const writing = offer?.status === "writing";

  return (
    <div className="space-y-8">
      <AutoRefresh active={writing} maxMs={6 * 60_000} />
      <BackLink href={`/jobs/${job.id}`}>{job.title}</BackLink>
      <section className="anim-rise relative overflow-hidden rounded-[28px] border border-neutral-200/80 bg-gradient-to-br from-white via-neutral-50 to-emerald-50/60 px-6 py-7 sm:px-9 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-emerald-950/20">
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative max-w-2xl">
          <p className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">Offer copilot</p>
          <h1 className="mt-2 text-4xl leading-[1.05] text-neutral-900 sm:text-5xl dark:text-neutral-50">
            Your offer from {job.company}, <em className="text-neutral-500">and what to ask for.</em>
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            Enter the offer, compare it with the posting&apos;s range and what {job.company} paid on H-1B filings, then get a
            plan: what to ask for, an email and a call script. It uses only the numbers here and puts anything it doesn&apos;t
            know in [brackets]. It&apos;s a starting point, not financial or legal advice.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <SectionTitle>The offer</SectionTitle>
        <Card>
          <OfferForm jobId={job.id} offer={offer} currency={state.currency} priorities={state.priorities} />
        </Card>
      </section>

      <section className="space-y-3">
        <SectionTitle hint={`Yearly, in ${offer?.currency || state.currency}. Only ranges in the same currency are shown.`}>
          How it compares
        </SectionTitle>
        <Card>
          <Benchmarks benchmarks={benchmarks} offer={offer} currency={offer?.currency || state.currency} />
        </Card>
      </section>

      <section className="space-y-3">
        <SectionTitle>Negotiation plan</SectionTitle>
        <PlanSection jobId={job.id} offer={offer} aiEnabled={state.ai_enabled} />
      </section>

      {offer && (
        <section className="space-y-3">
          <SectionTitle>How it ended</SectionTitle>
          <Card className="space-y-4">
            <OfferResultForm jobId={job.id} offer={offer} />
            <div className="border-t border-neutral-200/70 pt-4 dark:border-neutral-800">
              <ActionButton
                action={deleteOffer.bind(null, job.id)}
                variant="danger"
                confirm="Delete this offer and its plan?"
                pendingText="Deleting…"
              >
                <Trash2 className="size-4" strokeWidth={1.8} aria-hidden />
                Delete offer
              </ActionButton>
            </div>
          </Card>
        </section>
      )}
    </div>
  );
}

/** Ranges on one shared scale, with the offer's base as a line across them. */
function Benchmarks({ benchmarks, offer, currency }: { benchmarks: Benchmark[]; offer: Offer | null; currency: string }) {
  if (benchmarks.length === 0)
    return (
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        No ranges to compare with yet: the posting has no pay range in {currency}, {currency === "USD" ? "there are no H-1B filings for similar titles here, " : ""}
        and your profile has no target salary in {currency}.
      </p>
    );
  const base = offer?.base || 0;
  const values = benchmarks.flatMap((b) => [b.low, b.high]).concat(base ? [base] : []);
  const lo = Math.min(...values) * 0.9;
  const hi = Math.max(...values) * 1.05;
  const pos = (n: number) => `${((n - lo) / (hi - lo || 1)) * 100}%`;
  return (
    <div className="space-y-5">
      <ul className="space-y-4">
        {benchmarks.map((b, i) => {
          const point = b.low === b.high;
          return (
            <li key={i} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                <span className="text-neutral-800 dark:text-neutral-200">{b.label}</span>
                <span className="text-neutral-600 tabular-nums dark:text-neutral-400">
                  {point ? formatMoney(b.mid, currency) : `${formatMoney(b.low, currency)} – ${formatMoney(b.high, currency)}`}
                  {!point && b.source === "h1b" && ` · median ${formatMoney(b.mid, currency)}`}
                </span>
              </div>
              <div className="relative h-3 rounded-full bg-neutral-100 dark:bg-neutral-800" aria-hidden>
                {point ? (
                  <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-600 ring-2 ring-white dark:bg-sky-400 dark:ring-neutral-900" style={{ left: pos(b.mid) }} />
                ) : (
                  <>
                    <span className="absolute inset-y-0 rounded-full bg-sky-600/70 dark:bg-sky-400/70" style={{ left: pos(b.low), width: `calc(${pos(b.high)} - ${pos(b.low)})` }} />
                    <span className="absolute inset-y-[-2px] w-0.5 -translate-x-1/2 rounded-full bg-sky-900 dark:bg-sky-100" style={{ left: pos(b.mid) }} />
                  </>
                )}
                {base > 0 && (
                  <span className="absolute inset-y-[-4px] w-0.5 -translate-x-1/2 rounded-full bg-amber-600 dark:bg-amber-400" style={{ left: pos(base) }} />
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {base > 0 ? (
        <p className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
          <span className="inline-block h-3 w-0.5 rounded-full bg-amber-600 dark:bg-amber-400" aria-hidden />
          Your offer&apos;s base: <span className="tabular-nums">{formatMoney(base, currency)}</span>
          <span className="ml-3 inline-block h-2 w-5 rounded-full bg-sky-600/70 dark:bg-sky-400/70" aria-hidden />
          Range (25th to 75th percentile for H-1B filings)
        </p>
      ) : (
        <p className="text-xs text-neutral-500">Save the offer to see where its base falls.</p>
      )}
    </div>
  );
}

function PlanSection({ jobId, offer, aiEnabled }: { jobId: number; offer: Offer | null; aiEnabled: boolean }) {
  if (!aiEnabled)
    return (
      <Card>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Negotiation plans aren&apos;t available right now.</p>
      </Card>
    );
  if (!offer)
    return (
      <Card>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Save the offer first, then ask for a plan.</p>
      </Card>
    );
  if (offer.status === "writing")
    return (
      <Card className="flex items-center gap-3">
        <Badge tone="blue" pulse>
          Writing
        </Badge>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Claude is writing your plan. This takes about a minute.</p>
      </Card>
    );
  if (offer.status !== "ready")
    return (
      <Card className="space-y-3">
        {offer.status === "failed" && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-300">
            The plan couldn&apos;t be written{offer.error ? `: ${offer.error}` : ""}. Try again.
          </p>
        )}
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Claude reads the offer, the ranges above, your notes and priorities, and your years of experience and current
          title from your profile.
        </p>
        <PlanButton jobId={jobId} label="Write my negotiation plan" />
      </Card>
    );
  return <PlanView jobId={jobId} offer={offer} plan={offer.plan} />;
}

function List({ items }: { items?: string[] | null }) {
  if (!items?.length) return null;
  return (
    <ul className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2.5">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden />
          {t}
        </li>
      ))}
    </ul>
  );
}

function PlanView({ jobId, offer, plan }: { jobId: number; offer: Offer; plan: OfferPlan }) {
  const asks = plan.asks ?? [];
  return (
    <div className="space-y-4">
      {plan.summary && (
        <Card className="space-y-2">
          <h3 className="flex items-center gap-2 font-display text-2xl">
            <Handshake className="size-5 text-neutral-400" strokeWidth={1.6} aria-hidden />
            The plan
          </h3>
          <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{plan.summary}</p>
        </Card>
      )}
      {asks.length > 0 && (
        <Card className="space-y-3">
          <h3 className="font-display text-2xl">What to ask for</h3>
          <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {asks.map((a, i) => (
              <li key={i} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
                <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{a.item}</span>
                <span className="space-y-1">
                  <span className="block text-sm text-neutral-800 dark:text-neutral-200">{a.ask}</span>
                  <span className="block text-xs text-neutral-500">{a.why}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        {!!plan.talking_points?.length && (
          <Card className="space-y-3">
            <h3 className="flex items-center gap-2 font-display text-2xl">
              <Lightbulb className="size-5 text-neutral-400" strokeWidth={1.6} aria-hidden />
              Talking points
            </h3>
            <List items={plan.talking_points} />
          </Card>
        )}
        {!!plan.call_script?.length && (
          <Card className="space-y-3">
            <h3 className="flex items-center gap-2 font-display text-2xl">
              <MessageSquareText className="size-5 text-neutral-400" strokeWidth={1.6} aria-hidden />
              On the call
            </h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-neutral-700 dark:text-neutral-300">
              {plan.call_script.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ol>
          </Card>
        )}
        {!!plan.questions?.length && (
          <Card className="space-y-3">
            <h3 className="font-display text-2xl">Questions to ask</h3>
            <List items={plan.questions} />
          </Card>
        )}
        {!!plan.avoid?.length && (
          <Card className="space-y-3">
            <h3 className="flex items-center gap-2 font-display text-2xl">
              <TriangleAlert className="size-5 text-neutral-400" strokeWidth={1.6} aria-hidden />
              Avoid
            </h3>
            <List items={plan.avoid} />
          </Card>
        )}
      </div>
      {plan.email && (
        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-2xl">Email to send</h3>
            <CopyText text={plan.email} label="Copy email" />
          </div>
          <p className="rounded-2xl bg-neutral-50 p-4 text-sm leading-relaxed whitespace-pre-line text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
            {plan.email}
          </p>
          <p className="text-xs text-neutral-500">Fill in anything in [brackets] before you send it. Nothing is sent for you.</p>
        </Card>
      )}
      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
        {offer.plan_at && <span>Written {formatDateTime(offer.plan_at)}.</span>}
        <PlanButton jobId={jobId} label="Write a new plan" variant="secondary" />
      </div>
    </div>
  );
}
