"use client";

import { createContext, useActionState, useContext } from "react";

import { removeResume, saveProfile, uploadResume } from "@/app/(app)/profile/actions";
import type { ActionResult, Completion, Profile, Resume } from "@/lib/types";

import { ActionButton } from "./ActionButton";
import { Card, SectionTitle, buttonClass, inputClass } from "./ui";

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
          needed for auto apply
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
  };
}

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

export function ProfileForm({ email, profile, completion }: { email: string; profile: Profile; completion: Completion }) {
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
            <Field name="address_line1" label="Street address" autoComplete="address-line1" f={f} />
            <Field name="address_line2" label="Apartment, suite (optional)" autoComplete="address-line2" f={f} />
            <Field name="city" label="City" autoComplete="address-level2" f={f} />
            <Field name="state" label="State / region" autoComplete="address-level1" f={f} />
            <Field name="postal_code" label="ZIP / postal code" autoComplete="postal-code" f={f} />
            <Field name="country" label="Country" autoComplete="country-name" f={f} />
          </div>
        </Section>

        <Section
          id="personal"
          title="Personal details"
          description="Some applications ask these. They're only filled in where a form asks for them."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="date_of_birth" label="Date of birth" type="date" autoComplete="bday" f={f} />
            <Field name="citizenship" label="Citizenship" placeholder="United States" f={f} />
          </div>
        </Section>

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

        <Section
          id="self_id"
          title="Voluntary self-identification"
          description="US employers ask these on an optional form. Your choice is copied as-is, and Hunt HQ never guesses. “Prefer not to say” is always fine."
        >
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
        </Section>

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

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function ResumeSection({ resume }: { resume: Resume | null }) {
  const [state, action, pending] = useActionState(uploadResume, null);
  return (
    <Section id="resume" title="Resume" description="PDF or DOCX, up to 5 MB. Used when applying.">
      {resume ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-3 text-sm dark:border-neutral-800 dark:bg-neutral-950/40">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-12 w-10 shrink-0 place-items-center rounded-lg border border-neutral-200 bg-white font-mono text-[10px] font-semibold text-red-700 uppercase shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-red-300">
              {resume.file_name.split(".").pop()}
            </span>
            <div className="min-w-0">
            <a href="/profile/resume" className="block truncate font-medium hover:underline">
              {resume.file_name}
            </a>
            <p className="text-xs text-neutral-500">
              {formatSize(resume.size)} · uploaded{" "}
              {new Date(resume.uploaded_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
            </div>
          </div>
          <ActionButton action={removeResume} variant="danger" confirm="Remove your resume? Hunt HQ needs one to apply and tailor, so you’ll be asked to upload another." pendingText="Removing…">
            Remove
          </ActionButton>
        </div>
      ) : (
        <p className="text-sm text-neutral-500">No resume uploaded yet.</p>
      )}
      <form
        action={action}
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-4 dark:border-neutral-700 dark:bg-neutral-950/30"
      >
        <input
          type="file"
          name="file"
          required
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          aria-label="Resume file"
          className="min-w-0 flex-1 text-sm text-neutral-600 file:mr-3 file:h-9 file:cursor-pointer file:rounded-full file:border file:border-neutral-300 file:bg-white file:px-4 file:text-sm file:font-medium file:text-neutral-800 hover:file:border-neutral-400 dark:text-neutral-400 dark:file:border-neutral-700 dark:file:bg-neutral-900 dark:file:text-neutral-100"
        />
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Uploading…" : resume ? "Replace" : "Upload"}
        </button>
        <Message state={state} />
      </form>
    </Section>
  );
}
