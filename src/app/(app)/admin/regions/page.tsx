import { AdminTabs } from "@/components/AdminTabs";
import { Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getProfile, listRegionRequests } from "@/lib/api";
import { countryName } from "@/lib/format";
import type { AdminRegionRequest } from "@/lib/types";

export const metadata = { title: "Region requests · Hunt HQ" };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const name = (c: string) => (c.length === 2 ? `${countryName(c)} (${c})` : c);

export default function RegionRequestsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHero
          eyebrow="Admin"
          title={
            <>
              Region <em>requests.</em>
            </>
          }
        >
          People outside the US and India asking for Hunt HQ in their country. The country comes from their address when
          they asked.
        </PageHero>
        <AdminTabs current="/admin/regions" />
        <Reveal fallback={<SkeletonList rows={2} />}>
          <Requests />
        </Reveal>
      </div>
    </PageTransition>
  );
}

async function Requests() {
  let requests: AdminRegionRequest[] = [];
  let countries: { country: string; count: number }[] = [];
  let admin = false;
  try {
    admin = (await getProfile()).is_admin;
    if (admin) ({ requests, countries } = await listRegionRequests());
  } catch (err) {
    return <ErrorBox title="Couldn't load the requests" message={apiErrorMessage(err)} />;
  }
  if (!admin) return <ErrorBox title="Not available" message="This page is only for Hunt HQ admins." />;
  if (requests.length === 0) return <EmptyState title="No requests yet">Requests show up here, counted by country.</EmptyState>;
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <SectionTitle count={countries.length}>By country</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {countries.map((c) => (
            <Card key={c.country} className="flex items-baseline justify-between gap-2 p-4 text-sm">
              <span>{name(c.country)}</span>
              <span className="font-display text-2xl tabular-nums">{c.count}</span>
            </Card>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <SectionTitle count={requests.length}>Latest</SectionTitle>
        <Card className="divide-y divide-neutral-200/70 p-0 dark:divide-neutral-800">
          {requests.map((r) => (
            <div key={r.id} className="space-y-1 px-5 py-3 text-sm">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-medium">{r.email}</span>
                <span className="text-neutral-500">{name(r.country)}</span>
                <span className="text-xs text-neutral-500">{day(r.created_at)}</span>
              </div>
              {r.note && <p className="text-neutral-600 dark:text-neutral-400">{r.note}</p>}
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
