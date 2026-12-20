"use client";

import { Plus, X } from "lucide-react";
import { useActionState, useState, type ReactNode } from "react";

import { saveCollegeProfile } from "@/app/college-actions";
import {
  COLLEGE_COUNTRIES,
  CITIZENSHIPS,
  CURRENCIES,
  CURRENT_LEVELS,
  GRADE_SCALES,
  INTAKE_TERMS,
  MAX_FIELDS,
  TARGET_LEVELS,
  TESTS,
  emptyCollegeProfile,
} from "@/lib/college";
import type { ActionResult, CollegeProfile, TestScore } from "@/lib/types";

import { Card, buttonClass, iconButtonClass, inputClass } from "../ui";

const label = "mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300";
const chip =
  "press inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-200 bg-white/70 px-3 py-1.5 text-sm transition-colors has-[:checked]:border-neutral-900 has-[:checked]:bg-neutral-900 has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 dark:border-neutral-800 dark:bg-neutral-900/60 dark:has-[:checked]:border-neutral-100 dark:has-[:checked]:bg-neutral-100 dark:has-[:checked]:text-neutral-900";

const num = (v: string) => (v.trim() === "" ? null : Number.parseInt(v, 10));

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <div>
        <h2 className="font-display text-2xl">{title}</h2>
        {hint && <p className="mt-1 text-sm text-neutral-500">{hint}</p>}
      </div>
      {children}
    </Card>
  );
}

function Select({ id, value, onChange, options, placeholder }: { id: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder: string }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/**
 * The College profile: what the student wants to study and where, then their
 * studies so far and test scores. On onboarding it asks only for the first
 * part up front; the rest stays optional.
 */
export function CollegeProfileForm({ initial, onboarding = false }: { initial: CollegeProfile | null; onboarding?: boolean }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(saveCollegeProfile, null);
  const [p, setP] = useState<CollegeProfile>(() => ({ ...emptyCollegeProfile(), ...initial }));
  const [field, setField] = useState("");
  const set = <K extends keyof CollegeProfile>(k: K, v: CollegeProfile[K]) => setP((old) => ({ ...old, [k]: v }));
  const year = new Date().getFullYear();

  function addField() {
    const f = field.trim();
    if (!f || p.target_fields.includes(f) || p.target_fields.length >= MAX_FIELDS) return;
    set("target_fields", [...p.target_fields, f]);
    setField("");
  }
  const setTest = (i: number, t: Partial<TestScore>) => set("tests", p.tests.map((x, j) => (j === i ? { ...x, ...t } : x)));
  const ready = p.target_level !== "" && p.target_countries.length > 0;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="profile" value={JSON.stringify(p)} />
      {onboarding && <input type="hidden" name="onboarding" value="1" />}

      <Section title="What you want to study" hint={onboarding ? "The level and at least one country are all we need to start." : undefined}>
        <fieldset>
          <legend className={label}>Level</legend>
          <div className="flex flex-wrap gap-2">
            {TARGET_LEVELS.map((l) => (
              <label key={l.value} className={chip}>
                <input type="radio" name="target_level_choice" className="sr-only" checked={p.target_level === l.value} onChange={() => set("target_level", l.value)} />
                {l.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className={label}>Countries</legend>
          <div className="flex flex-wrap gap-2">
            {COLLEGE_COUNTRIES.map((c) => (
              <label key={c.code} className={chip}>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={p.target_countries.includes(c.code)}
                  onChange={(e) =>
                    set("target_countries", e.target.checked ? [...p.target_countries, c.code] : p.target_countries.filter((x) => x !== c.code))
                  }
                />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="field_input" className={label}>
            Fields of study <span className="font-normal text-neutral-500">(up to {MAX_FIELDS})</span>
          </label>
          <div className="flex gap-2">
            <input
              id="field_input"
              value={field}
              maxLength={80}
              disabled={p.target_fields.length >= MAX_FIELDS}
              placeholder="Computer Science, Public Health, ..."
              onChange={(e) => setField(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addField();
                }
              }}
              className={inputClass}
            />
            <button type="button" onClick={addField} disabled={!field.trim() || p.target_fields.length >= MAX_FIELDS} className={buttonClass.secondary}>
              Add
            </button>
          </div>
          {p.target_fields.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {p.target_fields.map((f) => (
                <li key={f} className="inline-flex items-center gap-1 rounded-full bg-neutral-100 py-1 pr-1 pl-3 text-sm dark:bg-neutral-800">
                  {f}
                  <button
                    type="button"
                    onClick={() => set("target_fields", p.target_fields.filter((x) => x !== f))}
                    className="grid size-6 place-items-center rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700"
                    aria-label={`Remove ${f}`}
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="intake_term" className={label}>
              Intake
            </label>
            <Select id="intake_term" value={p.intake_term} onChange={(v) => set("intake_term", v)} options={INTAKE_TERMS} placeholder="Not sure yet" />
          </div>
          <div>
            <label htmlFor="intake_year" className={label}>
              Year
            </label>
            <Select
              id="intake_year"
              value={p.intake_year ? String(p.intake_year) : ""}
              onChange={(v) => set("intake_year", num(v))}
              options={Array.from({ length: 6 }, (_, i) => ({ value: String(year + i), label: String(year + i) }))}
              placeholder="Not sure yet"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
          <div>
            <label htmlFor="budget" className={label}>
              Yearly budget <span className="font-normal text-neutral-500">(tuition and living, optional)</span>
            </label>
            <input
              id="budget"
              type="number"
              min={0}
              step={1000}
              inputMode="numeric"
              value={p.budget ?? ""}
              onChange={(e) => set("budget", num(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="budget_currency" className={label}>
              Currency
            </label>
            <Select id="budget_currency" value={p.budget_currency} onChange={(v) => set("budget_currency", v)} options={CURRENCIES.map((c) => ({ value: c, label: c }))} placeholder="Choose" />
          </div>
        </div>
        <div className="sm:max-w-sm">
          <label htmlFor="citizenship" className={label}>
            Citizenship <span className="font-normal text-neutral-500">(optional, for the visa steps)</span>
          </label>
          <Select id="citizenship" value={p.citizenship} onChange={(v) => set("citizenship", v)} options={CITIZENSHIPS.map((c) => ({ value: c.code, label: c.name }))} placeholder="Choose" />
        </div>
      </Section>

      <Section title="Your studies so far" hint="Optional. It helps you compare programs' requirements with what you have.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="current_level" className={label}>
              Current or latest level
            </label>
            <Select id="current_level" value={p.current_level} onChange={(v) => set("current_level", v)} options={CURRENT_LEVELS} placeholder="Choose" />
          </div>
          <div>
            <label htmlFor="institution" className={label}>
              School or university
            </label>
            <input id="institution" value={p.institution} maxLength={200} onChange={(e) => set("institution", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="field" className={label}>
              Field of study
            </label>
            <input id="field" value={p.field} maxLength={200} onChange={(e) => set("field", e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-[6rem_1fr] gap-2">
            <div>
              <label htmlFor="grade" className={label}>
                Grade
              </label>
              <input id="grade" value={p.grade} maxLength={20} placeholder="8.4" onChange={(e) => set("grade", e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="grade_scale" className={label}>
                Scale
              </label>
              <Select id="grade_scale" value={p.grade_scale} onChange={(v) => set("grade_scale", v)} options={GRADE_SCALES} placeholder="Choose" />
            </div>
          </div>
          <div>
            <label htmlFor="graduation_year" className={label}>
              Graduation year
            </label>
            <input
              id="graduation_year"
              type="number"
              min={1960}
              max={year + 8}
              value={p.graduation_year ?? ""}
              onChange={(e) => set("graduation_year", num(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="work_years" className={label}>
              Years of work experience
            </label>
            <input
              id="work_years"
              type="number"
              min={0}
              max={50}
              value={p.work_years ?? ""}
              onChange={(e) => set("work_years", num(e.target.value))}
              className={inputClass}
            />
          </div>
        </div>
      </Section>

      <Section title="Test scores" hint="Optional. Add tests you've taken, or booked ones as planned.">
        {p.tests.length > 0 && (
          <ul className="space-y-3">
            {p.tests.map((t, i) => (
              <li key={i} className="grid items-end gap-2 sm:grid-cols-[9rem_1fr_11rem_auto_auto]">
                <div>
                  <label htmlFor={`test_${i}`} className={label}>
                    Test
                  </label>
                  <select id={`test_${i}`} value={t.test} onChange={(e) => setTest(i, { test: e.target.value })} className={inputClass}>
                    {TESTS.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`score_${i}`} className={label}>
                    Score
                  </label>
                  <input id={`score_${i}`} value={t.score} maxLength={20} disabled={t.planned} onChange={(e) => setTest(i, { score: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label htmlFor={`date_${i}`} className={label}>
                    {t.planned ? "Booked for" : "Taken on"}
                  </label>
                  <input id={`date_${i}`} type="date" value={t.date} onChange={(e) => setTest(i, { date: e.target.value })} className={inputClass} />
                </div>
                <label className="flex h-11 items-center gap-2 text-sm">
                  <input type="checkbox" checked={t.planned} onChange={(e) => setTest(i, { planned: e.target.checked, score: e.target.checked ? "" : t.score })} />
                  Planned
                </label>
                <button type="button" onClick={() => set("tests", p.tests.filter((_, j) => j !== i))} className={iconButtonClass} aria-label={`Remove ${t.test}`} title={`Remove ${t.test}`}>
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        {p.tests.length < 10 && (
          <button type="button" onClick={() => set("tests", [...p.tests, { test: "IELTS", score: "", date: "", planned: false }])} className={buttonClass.secondary}>
            <Plus className="size-4" aria-hidden />
            Add a test
          </button>
        )}
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending || (onboarding && !ready)} className={buttonClass.primary}>
          {pending ? "Saving…" : onboarding ? "Save and see my dashboard" : "Save"}
        </button>
        {onboarding && !ready && <p className="text-sm text-neutral-500">Choose a level and a country to continue.</p>}
        {state && (
          <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}>
            {state.ok ? state.message : state.error}
          </p>
        )}
      </div>
    </form>
  );
}
