import { DecideForm } from "./DecideForm";
import { AdminTabs } from "@/components/AdminTabs";
import { Badge, Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getProfile, listTrialRequests } from "@/lib/api";
import type { AdminTrialRequest } from "@/lib/types";

export const metadata = { title: "Trial requests · Hunt HQ" };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function TrialRequestsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHero
          eyebrow="Admin"
          title={
            <>
              Trial <em>requests.</em>
            </>
          }
        >
          People asking for more time on their free trial. Approving adds days from the later of their trial&apos;s end
          and today.
        </PageHero>
        <AdminTabs current="/admin/trials" />
        <Reveal fallback={<SkeletonList rows={2} />}>
          <Requests />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Requests() {
  let admin = false;
  let pending: AdminTrialRequest[] = [];
  let decided: AdminTrialRequest[] = [];
  try {
    admin = (await getProfile()).is_admin;
    if (admin) {
      [{ requests: pending }, { requests: decided }] = await Promise.all([
        listTrialRequests("pending"),
        listTrialRequests("decided"),
      ]);
    }
  } catch (err) {
    return <ErrorBox title="Couldn't load the requests" message={apiErrorMessage(err)} />;
  }
  if (!admin) return <ErrorBox title="Not available" message="This page is only for Hunt HQ admins." />;
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <SectionTitle count={pending.length}>Waiting for a reply</SectionTitle>
        {pending.length === 0 ? (
          <EmptyState title="No requests">New requests show up here.</EmptyState>
        ) : (
          pending.map((r) => (
            <Card key={r.id} className="space-y-4">
              <Who r={r} />
              {r.reason ? (
                <blockquote className="rounded-xl bg-neutral-100/80 px-3.5 py-2.5 text-sm whitespace-pre-wrap text-neutral-800 dark:bg-neutral-800/60 dark:text-neutral-200">
                  {r.reason}
                </blockquote>
              ) : (
                <p className="text-sm text-neutral-500 italic">No note.</p>
              )}
              <DecideForm id={r.id} />
            </Card>
          ))
        )}
      </section>
      {decided.length > 0 && (
        <section className="space-y-3">
          <SectionTitle count={decided.length}>Recent decisions</SectionTitle>
          <Card className="divide-y divide-neutral-200/70 p-0 dark:divide-neutral-800">
            {decided.map((r) => (
              <div key={r.id} className="space-y-1 px-5 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{r.name || r.email}</span>
                  {r.name && <span className="text-neutral-500">{r.email}</span>}
                  {r.status === "approved" ? (
                    <Badge tone="green">+{r.days} days</Badge>
                  ) : (
                    <Badge>Declined</Badge>
                  )}
                  {r.decided_at && <span className="text-xs text-neutral-500">{day(r.decided_at)}</span>}
                </div>
                {r.response && <p className="text-neutral-600 dark:text-neutral-400">Reply: {r.response}</p>}
              </div>
            ))}
          </Card>
        </section>
      )}
    </div>
  );
}

function Who({ r }: { r: AdminTrialRequest }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="font-medium text-neutral-900 dark:text-neutral-100">{r.name || r.email}</p>
        {r.name && <p className="text-sm text-neutral-500">{r.email}</p>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Badge tone={r.trial.active ? "amber" : "neutral"} dot>
          {r.trial.active
            ? `${r.trial.days_left} day${r.trial.days_left === 1 ? "" : "s"} left`
            : `Ended ${day(r.trial.ends_at)}`}
        </Badge>
        <Badge>Signed up {day(r.signed_up_at)}</Badge>
        <Badge>Asked {day(r.created_at)}</Badge>
        {r.earlier_requests > 0 && (
          <Badge tone="blue">
            {r.earlier_requests} earlier request{r.earlier_requests === 1 ? "" : "s"}
          </Badge>
        )}
      </div>
    </div>
  );
}
