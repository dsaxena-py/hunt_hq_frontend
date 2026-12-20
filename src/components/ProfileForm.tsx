"use client";

import { createContext, useActionState, useContext } from "react";

import { saveProfile } from "@/app/(app)/profile/actions";
import type { ActionResult, Completion, Profile } from "@/lib/types";

import { ChevronDown } from "lucide-react";

import { Card, SectionTitle, buttonClass, inputClass } from "./ui";
import { EXTENSION } from "@/lib/features";

const label = "mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400";

function Message({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return state.ok ? (
    <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
      {state.message}
    </p>
  ) : (
    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
      {state.error}
    </p>
  );
}

/** Fields auto apply still needs, so their labels can say so. */
const Needed = createContext<Set<string>>(new Set());

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  const needed = useContext(Needed).has(htmlFor);
  return (
    <label htmlFor={htmlFor} className={label}>
      {children}
      {needed && (
        <span className="ml-1.5 inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
          <span className="size-1.5 rounded-full bg-amber-500" aria-hidden />
          {EXTENSION ? "needed for auto apply" : "missing"}
        </span>
      )}
    </label>
  );
}

const yn = (v: boolean | null) => (v === true ? "yes" : v === false ? "no" : "");

/** Profile values as the form's string fields. */
function toFields(p: Profile): Record<string, string> {
  return {
    first_name: p.first_name,
    last_name: p.last_name,
    preferred_name: p.preferred_name ?? "",
    pronouns: p.pronouns ?? "",
    phone: p.phone,
    address_line1: p.address_line1 ?? "",
    address_line2: p.address_line2 ?? "",
    city: p.city,
    state: p.state,
    postal_code: p.postal_code ?? "",
    country: p.country,
    date_of_birth: p.date_of_birth ?? "",
    citizenship: p.citizenship ?? "",
    education_level: p.education_level ?? "",
    start_availability: p.start_availability ?? "",
    gender: p.gender ?? "",
    ethnicity: p.ethnicity ?? "",
    veteran: p.veteran ?? "",
    disability: p.disability ?? "",
    linkedin_url: p.linkedin_url,
    github_url: p.github_url,
    portfolio_url: p.portfolio_url,
    current_title: p.current_title,
    current_company: p.current_company,
    years_experience: p.years_experience?.toString() ?? "",
    work_authorization: p.work_authorization,
    needs_sponsorship: yn(p.needs_sponsorship),
    willing_to_relocate: yn(p.willing_to_relocate),
    target_titles: (p.target_titles ?? []).join(", "),
    target_locations: (p.target_locations ?? []).join(", "),
    remote_preference: p.remote_preference,
    min_salary: p.min_salary?.toString() ?? "",
    salary_currency: p.salary_currency || "USD",
    notice_period_days: p.notice_period_days?.toString() ?? "",
    serving_notice: yn(p.serving_notice),
    last_working_day: p.last_working_day ?? "",
    current_ctc_lpa: lakhs(p.current_ctc),
    expected_ctc_lpa: lakhs(p.expected_ctc),
  };
}

/** A yearly amount in lakhs, e.g. 1250000 → "12.5". */
function lakhs(v: number | null | undefined) {
  if (v == null) return "";
  return String(Math.round((v / 100000) * 100) / 100);
}

/** India-only fields, kept as hidden inputs elsewhere so saving doesn't clear them. */
const indiaFields = ["notice_period_days", "serving_notice", "last_working_day", "current_ctc_lpa", "expected_ctc_lpa"];

function Field({
  name,
  label: text,
  f,
  hint,
  ...props
}: { name: string; label: string; f: Record<string, string>; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label htmlFor={name}>{text}</Label>
      <input id={name} name={name} defaultValue={f[name]} className={inputClass} {...props} />
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

function Select({
  name,
  label: text,
  f,
  options,
}: {
  name: string;
  label: string;
  f: Record<string, string>;
  options: [string, string][];
}) {
  return (
    <div>
      <Label htmlFor={name}>{text}</Label>
      <select id={name} name={name} defaultValue={f[name]} className={inputClass}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

const yesNoOptions: [string, string][] = [
  ["", "Not set"],
  ["yes", "Yes"],
  ["no", "No"],
];

const declineOption: [string, string] = ["decline", "Prefer not to say"];

function Section({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card id={id} className="anim-rise scroll-mt-24 space-y-5">
      <div>
        <SectionTitle hint={description}>{title}</SectionTitle>
      </div>
      {children}
    </Card>
  );
}

const SELF_ID_NOTE =
  "US employers ask these on an optional form. Your choice is copied as-is, and Hunt HQ never guesses. “Prefer not to say” is always fine.";

function StreetAddress({ f }: { f: Record<string, string> }) {
  return (
    <>
      <Field name="address_line1" label="Street address" autoComplete="address-line1" f={f} />
      <Field name="address_line2" label="Apartment, suite (optional)" autoComplete="address-line2" f={f} />
    </>
  );
}

function PostalCode({ f }: { f: Record<string, string> }) {
  return <Field name="postal_code" label="ZIP / postal code" autoComplete="postal-code" f={f} />;
}

function PersonalFields({ f }: { f: Record<string, string> }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field name="date_of_birth" label="Date of birth" type="date" autoComplete="bday" f={f} />
      <Field name="citizenship" label="Citizenship" placeholder="United States" f={f} />
    </div>
  );
}

function SelfIDFields({ f }: { f: Record<string, string> }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Select
        name="gender"
        label="Gender"
        f={f}
        options={[["", "Not set"], ["male", "Male"], ["female", "Female"], ["non_binary", "Non-binary"], declineOption]}
      />
      <Select
        name="ethnicity"
        label="Race / ethnicity"
        f={f}
        options={[
          ["", "Not set"],
          ["hispanic", "Hispanic or Latino"],
          ["white", "White"],
          ["black", "Black or African American"],
          ["asian", "Asian"],
          ["native_american", "American Indian or Alaska Native"],
          ["pacific_islander", "Native Hawaiian or Pacific Islander"],
          ["two_or_more", "Two or more races"],
          declineOption,
        ]}
      />
      <Select
        name="veteran"
        label="Veteran status"
        f={f}
        options={[
          ["", "Not set"],
          ["not_veteran", "I am not a protected veteran"],
          ["protected_veteran", "I am a protected veteran"],
          declineOption,
        ]}
      />
      <Select
        name="disability"
        label="Disability"
        f={f}
        options={[
          ["", "Not set"],
          ["no", "No, I don't have a disability"],
          ["yes", "Yes, I have a disability"],
          declineOption,
        ]}
      />
    </div>
  );
}

/**
 * Without the extension: the details only some forms ask for, collapsed.
 * Opens on its own when any of them is filled in, so saved values are seen.
 * Closed <details> still submits its inputs, so saving never clears them.
 */
function ExtraDetails({ f }: { f: Record<string, string> }) {
  const extra = ["address_line1", "address_line2", "postal_code", "date_of_birth", "citizenship", "gender", "ethnicity", "veteran", "disability"];
  const filled = extra.filter((k) => f[k]).length;
  return (
    <Card id="extras" className="anim-rise scroll-mt-24 p-0!">
      <details open={filled > 0} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-5 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block font-display text-2xl text-neutral-900 dark:text-neutral-100">Optional: extra form details</span>
            <span className="mt-0.5 block text-sm text-neutral-500">
              Street address, date of birth, citizenship and voluntary self-ID. Only some forms ask; add them if you want
              prepared answers to include them.
              {filled > 0 && ` ${filled} filled in.`}
            </span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-neutral-500 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-6 border-t border-neutral-200/80 p-5 dark:border-neutral-800">
          <div className="grid gap-3 sm:grid-cols-2">
            <StreetAddress f={f} />
            <PostalCode f={f} />
          </div>
          <PersonalFields f={f} />
          <div id="self_id" className="scroll-mt-24 space-y-3">
            <div>
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Voluntary self-identification</p>
              <p className="text-xs text-neutral-500">{SELF_ID_NOTE}</p>
            </div>
            <SelfIDFields f={f} />
          </div>
        </div>
      </details>
    </Card>
  );
}

export function ProfileForm({
  email,
  profile,
  completion,
  india = false,
}: {
  email: string;
  profile: Profile;
  completion: Completion;
  /** The user's market is India: ask notice period and CTC. */
  india?: boolean;
}) {
  const [state, action, pending] = useActionState(saveProfile, null);
  // After a failed save, show what was submitted; otherwise the saved profile.
  const f = state && !state.ok && state.fields ? state.fields : toFields(profile);
  const needed = new Set(completion.missing.map((m) => m.field));

  // React resets forms after an action, and resets <select>s to the value they
  // had when first rendered. Re-mounting when the values change keeps every
  // field, including selects, showing `f`.
  return (
    <Needed.Provider value={needed}>
      <form key={JSON.stringify(f)} action={action} className="space-y-4">
        <Section id="contact" title="Contact" description="Used to fill in the contact section of applications.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="first_name" label="First name" autoComplete="given-name" f={f} />
            <Field name="last_name" label="Last name" autoComplete="family-name" f={f} />
            <Field name="preferred_name" label="Preferred name (optional)" autoComplete="nickname" f={f} />
            <Field name="pronouns" label="Pronouns (optional)" placeholder="she/her" maxLength={40} f={f} />
            <div>
              <label htmlFor="email" className={label}>
                Email
              </label>
              <input id="email" value={email} readOnly disabled className={`${inputClass} opacity-70`} />
            </div>
            <Field name="phone" label="Phone" type="tel" autoComplete="tel" placeholder="+1 555 010 0100" f={f} />
            {EXTENSION && <StreetAddress f={f} />}
            <Field name="city" label="City" autoComplete="address-level2" f={f} />
            <Field name="state" label={EXTENSION ? "State / region" : "State / region (optional)"} autoComplete="address-level1" f={f} />
            {EXTENSION && <PostalCode f={f} />}
            <Field name="country" label="Country" autoComplete="country-name" f={f} />
          </div>
        </Section>

        {EXTENSION && (
          <Section
            id="personal"
            title="Personal details"
            description="Some applications ask these. They're only filled in where a form asks for them."
          >
            <PersonalFields f={f} />
          </Section>
        )}

        <Section id="links" title="Links">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="linkedin_url" label="LinkedIn" placeholder="linkedin.com/in/you" f={f} />
            <Field name="github_url" label="GitHub (optional)" placeholder="github.com/you" f={f} />
            <Field name="portfolio_url" label="Portfolio or website (optional)" placeholder="you.dev" f={f} />
          </div>
        </Section>

        <Section id="experience" title="Experience">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="current_title" label="Current or most recent title" f={f} />
            <Field name="current_company" label="Current company (optional)" f={f} />
            <Field name="years_experience" label="Years of experience" type="number" min={0} max={70} f={f} />
            <Select
              name="education_level"
              label="Highest education"
              f={f}
              options={[
                ["", "Not set"],
                ["high_school", "High school"],
                ["associate", "Associate degree"],
                ["bachelor", "Bachelor's degree"],
                ["master", "Master's degree"],
                ["doctorate", "Doctorate"],
                ["other", "Other"],
              ]}
            />
          </div>
        </Section>

        <Section
          id="work"
          title="Work authorization"
          description="Applications almost always ask these. They're only used when you apply."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              name="work_authorization"
              label="Status in the country you're applying in"
              f={f}
              options={[
                ["", "Not set"],
                ["citizen", "Citizen"],
                ["permanent", "Permanent resident / green card"],
                ["visa", "Work visa (e.g. H-1B)"],
                ["student", "Student visa with work permit (e.g. F-1 OPT)"],
                ["needs_permit", "Not yet authorized"],
              ]}
            />
            <Select name="needs_sponsorship" label="Need visa sponsorship now or later?" f={f} options={yesNoOptions} />
            <Select name="willing_to_relocate" label="Willing to relocate?" f={f} options={yesNoOptions} />
            <Select
              name="start_availability"
              label="When you can start"
              f={f}
              options={[
                ["", "Not set"],
                ["immediately", "Immediately"],
                ["2_weeks", "In 2 weeks"],
                ["1_month", "In a month"],
                ["2_months", "In 2 months"],
                ["3_months", "In 3 months or more"],
              ]}
            />
          </div>
        </Section>

        <Section id="looking" title="What you're looking for">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              name="target_titles"
              label="Job titles"
              placeholder="Growth Engineer, Full Stack Engineer"
              hint="Separate with commas."
              f={f}
            />
            <Field
              name="target_locations"
              label="Locations"
              placeholder="New York, Remote"
              hint="Separate with commas."
              f={f}
            />
            <Select
              name="remote_preference"
              label="Work arrangement"
              f={f}
              options={[
                ["", "Not set"],
                ["any", "Any"],
                ["remote", "Remote only"],
                ["hybrid", "Hybrid"],
                ["onsite", "On-site"],
              ]}
            />
            <div className="grid grid-cols-[1fr_6rem] gap-2">
              <Field
                name="min_salary"
                label="Expected yearly salary"
                inputMode="numeric"
                placeholder="140000"
                hint="Used for salary questions and to filter jobs."
                f={f}
              />
              <Field name="salary_currency" label="Currency" maxLength={3} f={f} />
            </div>
          </div>
        </Section>

        {india ? (
          <Section
            id="india"
            title="Notice period and CTC"
            description="Indian applications ask these. They're only filled in where a form asks for them, in lakhs when it asks for LPA."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                name="notice_period_days"
                label="Notice period"
                f={f}
                options={[
                  ["", "Not set"],
                  ["0", "Immediate joiner"],
                  ["15", "15 days"],
                  ["30", "30 days"],
                  ["45", "45 days"],
                  ["60", "60 days"],
                  ["90", "90 days"],
                ]}
              />
              <Select name="serving_notice" label="Serving notice now?" f={f} options={yesNoOptions} />
              <Field name="last_working_day" label="Last working day (if serving notice)" type="date" f={f} />
              <div />
              <Field name="current_ctc_lpa" label="Current CTC (LPA)" inputMode="decimal" placeholder="12.5" f={f} />
              <Field name="expected_ctc_lpa" label="Expected CTC (LPA)" inputMode="decimal" placeholder="18" f={f} />
            </div>
          </Section>
        ) : (
          indiaFields.map((k) => <input key={k} type="hidden" name={k} value={f[k] ?? ""} />)
        )}

        {EXTENSION ? (
          <Section
            id="self_id"
            title="Voluntary self-identification"
            description={SELF_ID_NOTE}
          >
            <SelfIDFields f={f} />
          </Section>
        ) : (
          <ExtraDetails f={f} />
        )}

        <div className="sticky bottom-4 z-10 flex items-center gap-3 rounded-[26px] border border-neutral-200/80 bg-white/85 p-2 shadow-[0_18px_40px_-18px_rgb(31_28_25/0.45)] backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-900/85">
          <button type="submit" disabled={pending} className={buttonClass.primary}>
            {pending && <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
            {pending ? "Saving…" : "Save profile"}
          </button>
          <Message state={state} />
        </div>
      </form>
    </Needed.Provider>
  );
}
