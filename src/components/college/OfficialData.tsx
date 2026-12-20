import { Card } from "@/components/ui";
import type { CourseOfficial, UniversityOfficial } from "@/lib/types";

// Figures from government datasets, shown as published: CRICOS (Australia)
// and College Scorecard (US). Missing values are left out, never estimated.

export const wholeNumber = (n: number) => Math.round(n).toLocaleString("en-US");

const money = (n: number, currency = "USD") => `${currency === "AUD" ? "A$" : currency === "USD" ? "$" : `${currency} `}${wholeNumber(n)}`;

const percent = (r: number) => `${(r * 100).toFixed(r < 0.1 ? 1 : 0)}%`;

/** One line for a course list: "104 weeks · A$98,001 tuition". */
export function courseFigures(o: CourseOfficial): string {
  return [o.duration_weeks ? `${o.duration_weeks} weeks` : "", o.tuition ? `${money(o.tuition, o.currency)} tuition` : ""]
    .filter(Boolean)
    .join(" · ");
}

function Figure({ name, value, note }: { name: string; value: string; note?: string }) {
  return (
    <div>
      <dt className="text-xs tracking-wide text-neutral-500 uppercase">{name}</dt>
      <dd className="mt-1 text-sm font-medium">{value}</dd>
      {note && <dd className="mt-0.5 text-xs text-neutral-500">{note}</dd>}
    </div>
  );
}

/** A university's official figures: College Scorecard (US) or CRICOS (Australia). */
export function OfficialFacts({ o, title = "At a glance" }: { o: UniversityOfficial; title?: string }) {
  const items: { name: string; value: string; note?: string }[] = [];
  if (o.admission_rate != null) items.push({ name: "Admission rate", value: percent(o.admission_rate), note: "Undergraduate applicants admitted" });
  if (o.sat_average != null) items.push({ name: "Average SAT", value: wholeNumber(o.sat_average), note: "Admitted students, SAT or equivalent" });
  if (o.sat_reading_mid != null || o.sat_math_mid != null)
    items.push({
      name: "SAT midpoints",
      value: [o.sat_reading_mid != null && `Reading ${o.sat_reading_mid}`, o.sat_math_mid != null && `Math ${o.sat_math_mid}`].filter(Boolean).join(" · "),
      note: "As last reported",
    });
  if (o.act_mid != null) items.push({ name: "ACT midpoint", value: String(o.act_mid), note: "As last reported" });
  if (o.undergraduates != null || o.graduates != null)
    items.push({
      name: "Students",
      value: [o.undergraduates != null && `${wholeNumber(o.undergraduates)} undergraduate`, o.graduates != null && `${wholeNumber(o.graduates)} graduate`]
        .filter(Boolean)
        .join(" · "),
    });
  if (o.tuition_out_of_state != null)
    items.push({
      name: "Undergraduate tuition and fees",
      value: `${money(o.tuition_out_of_state)} a year`,
      note:
        o.tuition_in_state != null && o.tuition_in_state !== o.tuition_out_of_state
          ? `Out of state; ${money(o.tuition_in_state)} in state. Graduate tuition differs: check the course.`
          : "Graduate tuition differs: check the course.",
    });
  if (o.cost_of_attendance != null)
    items.push({ name: "Cost of attendance", value: `${money(o.cost_of_attendance)} a year`, note: "Undergraduate average: tuition, housing, food, books" });
  if (o.international_capacity != null)
    items.push({ name: "Overseas students", value: `Up to ${wholeNumber(o.international_capacity)}`, note: "Registered capacity at one time" });
  if (items.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl">{title}</h2>
      <Card className="space-y-4 p-5 sm:p-6">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <Figure key={i.name} {...i} />
          ))}
        </dl>
        <p className="text-xs text-neutral-500">{o.source === "cricos" ? <CricosCredit /> : <ScorecardCredit />}</p>
      </Card>
    </section>
  );
}

/** A course's CRICOS figures. */
export function CourseOfficialFacts({ o }: { o: CourseOfficial }) {
  const items: { name: string; value: string; note?: string }[] = [];
  if (o.level_name) items.push({ name: "Level", value: o.level_name });
  if (o.duration_weeks) items.push({ name: "Length", value: `${o.duration_weeks} weeks` });
  if (o.tuition) items.push({ name: "Tuition", value: money(o.tuition, o.currency), note: "The whole course" });
  if (o.other_fees) items.push({ name: "Other fees", value: money(o.other_fees, o.currency), note: "Non-tuition fees" });
  if (o.total_cost) items.push({ name: "Estimated total", value: money(o.total_cost, o.currency), note: "Course cost, not living costs" });
  if (o.field) items.push({ name: "Field of education, as registered", value: o.field });
  if (o.language) items.push({ name: "Taught in", value: o.language });
  if (o.code) items.push({ name: "CRICOS course code", value: o.code });
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl">From the CRICOS register</h2>
      <Card className="space-y-4 p-5 sm:p-6">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <Figure key={i.name} {...i} />
          ))}
        </dl>
        <p className="text-xs text-neutral-500">
          Fees are what the university registered for overseas students and can change: check its site before you apply. <CricosCredit />
        </p>
      </Card>
    </section>
  );
}

export function CricosCredit() {
  return (
    <>
      Source:{" "}
      <a href="https://data.gov.au/data/dataset/cricos" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        CRICOS
      </a>
      , Australian Government Department of Education, licensed under{" "}
      <a href="https://creativecommons.org/licenses/by/2.5/au/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        CC BY 2.5 AU
      </a>
      .
    </>
  );
}

export function ScorecardCredit() {
  return (
    <>
      Source:{" "}
      <a href="https://collegescorecard.ed.gov/data/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        College Scorecard
      </a>
      , US Department of Education. Figures are from its latest release and can be a few years old.
    </>
  );
}
