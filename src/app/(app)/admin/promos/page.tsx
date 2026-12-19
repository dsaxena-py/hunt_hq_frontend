import { setPromoActive } from "@/app/(app)/admin/actions";
import { ActionButton } from "@/components/ActionButton";
import { AdminTabs } from "@/components/AdminTabs";
import { Badge, Card, EmptyState, ErrorBox, PageHero, PageTransition, Reveal, SectionTitle, SkeletonList } from "@/components/ui";
import { apiErrorMessage, getProfile, listPromoCodes } from "@/lib/api";
import { site } from "@/lib/site";
import type { PromoCode } from "@/lib/types";

import { PromoForm } from "./PromoForm";

export const metadata = { title: "Promo codes · Hunt HQ" };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function PromoCodesPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHero
          eyebrow="Admin"
          title={
            <>
              Promo <em>codes.</em>
            </>
          }
        >
          A code gives free days on a US subscription: the card is saved at checkout and first charged after them. Each person
          can use a code once. India&apos;s one-time passes don&apos;t take codes.
        </PageHero>
        <AdminTabs current="/admin/promos" />
        <Reveal fallback={<SkeletonList rows={2} />}>
          <Codes />
        </Reveal>
      </div>
    </PageTransition>
  );
}

function status(p: PromoCode): { label: string; tone: "green" | "neutral" | "amber" } {
  if (!p.active) return { label: "Off", tone: "neutral" };
  if (p.expires_at && new Date(p.expires_at).getTime() < Date.now()) return { label: "Expired", tone: "amber" };
  if (p.max_uses > 0 && p.uses >= p.max_uses) return { label: "Used up", tone: "amber" };
  return { label: "Live", tone: "green" };
}

async function Codes() {
  let codes: PromoCode[] = [];
  let admin = false;
  try {
    admin = (await getProfile()).is_admin;
    if (admin) ({ promo_codes: codes } = await listPromoCodes());
  } catch (err) {
    return <ErrorBox title="Couldn't load the codes" message={apiErrorMessage(err)} />;
  }
  if (!admin) return <ErrorBox title="Not available" message="This page is only for Hunt HQ admins." />;
  return (
    <div className="space-y-8">
      <Card className="space-y-3">
        <SectionTitle>New code</SectionTitle>
        <PromoForm />
      </Card>
      <section className="space-y-3">
        <SectionTitle count={codes.length}>Codes</SectionTitle>
        {codes.length === 0 ? (
          <EmptyState title="No codes yet">Codes you create show up here, with how often they were used.</EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-left text-xs text-neutral-500 dark:bg-neutral-900">
                <tr>
                  <th className="px-4 py-2 font-medium">Code</th>
                  <th className="px-4 py-2 font-medium">Free days</th>
                  <th className="px-4 py-2 font-medium">Used</th>
                  <th className="px-4 py-2 font-medium">Last day</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {codes.map((p) => {
                  const st = status(p);
                  return (
                    <tr key={p.id} className="border-t border-neutral-200 align-top dark:border-neutral-800">
                      <td className="px-4 py-2">
                        <p className="font-mono font-medium">{p.code}</p>
                        <p className="mt-0.5 text-xs break-all text-neutral-500">
                          {site.appUrl}/billing?promo={p.code}
                        </p>
                        {p.note && <p className="mt-0.5 text-xs text-neutral-500">{p.note}</p>}
                      </td>
                      <td className="px-4 py-2 tabular-nums">{p.trial_days}</td>
                      <td className="px-4 py-2 tabular-nums">
                        {p.uses}
                        {p.max_uses > 0 && ` of ${p.max_uses}`}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">{p.expires_at ? day(p.expires_at) : "None"}</td>
                      <td className="px-4 py-2">
                        <Badge tone={st.tone} dot>
                          {st.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <ActionButton variant="ghost" action={setPromoActive.bind(null, p.id, !p.active)} pendingText="…">
                          {p.active ? "Turn off" : "Turn on"}
                        </ActionButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-neutral-500">A use counts once the checkout is completed.</p>
      </section>
    </div>
  );
}
