import type { TailorMarks } from "@/lib/tailor";
import type { ResumeDoc } from "@/lib/types";

const mark = "rounded bg-emerald-100/80 px-0.5 text-emerald-900 ring-1 ring-emerald-600/15 dark:bg-emerald-950 dark:text-emerald-200";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h3 className="border-b border-neutral-300 pb-0.5 text-[10px] font-bold tracking-[0.14em] text-neutral-800 uppercase">{title}</h3>
      <div className="mt-1.5">{children}</div>
    </section>
  );
}

/**
 * A resume laid out like the downloadable PDF, on a paper card. Changes from
 * the tailoring are highlighted.
 */
export function ResumePreview({ doc, marks }: { doc: ResumeDoc; marks?: TailorMarks }) {
  const contact = [doc.email, doc.phone, doc.location, ...(doc.links ?? [])].filter(Boolean);
  const dates = (a?: string, b?: string) => [a, b].filter(Boolean).join(" – ");
  return (
    <article className="rounded-xl bg-white p-6 font-sans text-[11px] leading-relaxed text-neutral-800 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_12px_32px_-12px_rgb(31_28_25/0.3)] ring-1 ring-neutral-200 sm:p-8">
      <p className="text-lg font-bold text-neutral-900">{doc.name}</p>
      {doc.headline && <p className="text-xs text-neutral-500">{doc.headline}</p>}
      {contact.length > 0 && <p className="mt-0.5 text-[10px] text-neutral-500">{contact.join("  |  ")}</p>}

      {doc.summary && (
        <Section title="Summary">
          <p className={marks?.summaryChanged ? mark : undefined}>{doc.summary}</p>
        </Section>
      )}
      {(doc.skills?.length ?? 0) > 0 && (
        <Section title="Skills">
          <p>
            {doc.skills!.map((s, i) => (
              <span key={s}>
                {i > 0 && ", "}
                <span className={marks?.addedSkills.has(s) ? mark : undefined}>{s}</span>
              </span>
            ))}
          </p>
        </Section>
      )}
      {(doc.experience?.length ?? 0) > 0 && (
        <Section title="Experience">
          <div className="space-y-2.5">
            {doc.experience!.map((r, i) => (
              <div key={i}>
                <div className="flex justify-between gap-3">
                  <p className="font-semibold text-neutral-900">{[r.title, r.company].filter(Boolean).join(", ")}</p>
                  <p className="shrink-0 text-neutral-500">{dates(r.start, r.end)}</p>
                </div>
                {r.location && <p className="text-[10px] text-neutral-500 italic">{r.location}</p>}
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {(r.bullets ?? []).map((b, j) => (
                    <li key={j}>
                      <span className={marks?.changedBullets.has(`${i}-${j}`) ? mark : undefined}>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}
      {(doc.projects?.length ?? 0) > 0 && (
        <Section title="Projects">
          <div className="space-y-2">
            {doc.projects!.map((p, i) => (
              <div key={i}>
                <p className="font-semibold text-neutral-900">{p.name}</p>
                {p.link && <p className="text-[10px] text-neutral-500 italic">{p.link}</p>}
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {(p.bullets ?? []).map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}
      {(doc.education?.length ?? 0) > 0 && (
        <Section title="Education">
          <div className="space-y-1.5">
            {doc.education!.map((e, i) => (
              <div key={i}>
                <div className="flex justify-between gap-3">
                  <p className="font-semibold text-neutral-900">{e.school}</p>
                  <p className="shrink-0 text-neutral-500">{dates(e.start, e.end)}</p>
                </div>
                <p className="text-[10px] text-neutral-500 italic">{[e.degree, e.field].filter(Boolean).join(", ")}</p>
              </div>
            ))}
          </div>
        </Section>
      )}
      {(doc.certifications?.length ?? 0) > 0 && (
        <Section title="Certifications">
          <ul className="list-disc pl-4">
            {doc.certifications!.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Section>
      )}
    </article>
  );
}
