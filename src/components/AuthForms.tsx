"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, type ReactNode } from "react";

import { forgotPassword, resetPassword, signIn, signUp } from "@/app/auth-actions";
import { legal } from "@/lib/legal";
import type { ActionResult } from "@/lib/types";

import { PasswordInput } from "./PasswordInput";
import { buttonClass, inputClass } from "./ui";
import { EXTENSION } from "@/lib/features";

const label = "mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300";
const textLink =
  "font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900 dark:text-neutral-100";

function Notice({ tone = "amber", children }: { tone?: "amber" | "emerald"; children: ReactNode }) {
  const color =
    tone === "amber"
      ? "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
      : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
  return (
    <p role="status" className={`rounded-lg px-3 py-2 text-sm ${color}`}>
      {children}
    </p>
  );
}
const submit = `${buttonClass.primary} h-11 w-full`;

function ErrorText({ state }: { state: ActionResult | null }) {
  if (!state || state.ok) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
      {state.error}
    </p>
  );
}

const fieldsOf = (s: ActionResult | null) => (s && !s.ok ? (s.fields ?? {}) : {});

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, null);
  const params = useSearchParams();
  const f = fieldsOf(state);
  return (
    <form action={action} className="space-y-4">
      {params.get("expired") && !state && <Notice>Your session ended. Please sign in again.</Notice>}
      {params.get("deleted") && !state && (
        <Notice tone="emerald">Your account and everything in it have been deleted.</Notice>
      )}
      <input type="hidden" name="next" value={params.get("next") ?? "/"} />
      <div>
        <label htmlFor="email" className={label}>
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={f.email} className={inputClass} />
      </div>
      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label htmlFor="password" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Password
          </label>
          <Link href="/forgot-password" className="text-xs text-neutral-500 underline-offset-4 hover:text-neutral-900 hover:underline dark:hover:text-neutral-100">
            Forgot password?
          </Link>
        </div>
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
      </div>
      <ErrorText state={state} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-neutral-500">
        New to Hunt HQ?{" "}
        <Link href="/signup" className={textLink}>
          Create an account
        </Link>
      </p>
    </form>
  );
}

const MODES = [
  { value: "jobs", title: "A job", hint: "Fresh openings every 4 hours, prepared answers, interview prep." },
  { value: "college", title: "A university place", hint: "Shortlist programs in the US, UK, Canada, Australia, Germany or India." },
] as const;

/** "What are you hunting?": Jobs or College hunt. ?mode=college picks College. */
function ModeChoice({ initial }: { initial: string }) {
  return (
    <fieldset>
      <legend className={label}>What are you hunting for?</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {MODES.map((m) => (
          <label
            key={m.value}
            className="press relative flex cursor-pointer flex-col gap-0.5 rounded-2xl border border-neutral-200 bg-white/70 px-3.5 py-3 text-sm transition-colors has-[:checked]:border-neutral-900 has-[:checked]:ring-1 has-[:checked]:ring-neutral-900 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 dark:border-neutral-800 dark:bg-neutral-900/60 dark:has-[:checked]:border-neutral-100 dark:has-[:checked]:ring-neutral-100"
          >
            <input type="radio" name="mode" value={m.value} defaultChecked={initial === m.value} required className="sr-only" />
            <span className="font-medium text-neutral-900 dark:text-neutral-100">{m.title}</span>
            <span className="text-xs leading-snug text-neutral-500">{m.hint}</span>
          </label>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-neutral-500">You can switch later in your profile.</p>
    </fieldset>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, null);
  const params = useSearchParams();
  const f = fieldsOf(state);
  const mode = f.mode || (params.get("mode") === "college" ? "college" : "jobs");
  return (
    <form action={action} className="space-y-4">
      <ModeChoice key={mode} initial={mode} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="first_name" className={label}>
            First name
          </label>
          <input id="first_name" name="first_name" autoComplete="given-name" defaultValue={f.first_name} className={inputClass} />
        </div>
        <div>
          <label htmlFor="last_name" className={label}>
            Last name
          </label>
          <input id="last_name" name="last_name" autoComplete="family-name" defaultValue={f.last_name} className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="email" className={label}>
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={f.email} className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className={label}>
          Password
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          aria-describedby="password-hint"
        />
        <p id="password-hint" className="mt-1 text-xs text-neutral-500">
          At least 8 characters.
        </p>
      </div>
      <div>
        <label htmlFor="confirm_password" className={label}>
          Confirm password
        </label>
        <PasswordInput
          id="confirm_password"
          name="confirm_password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
        />
      </div>
      <ErrorText state={state} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Creating account…" : `Start ${legal.trialDays}-day free trial`}
      </button>
      <p className="text-center text-xs leading-relaxed text-neutral-500">
        No card needed. By creating an account you agree to the{" "}
        <Link href="/terms" target="_blank" className="underline underline-offset-2 hover:text-neutral-800 dark:hover:text-neutral-200">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-neutral-800 dark:hover:text-neutral-200">
          Privacy Policy
        </Link>
        .
      </p>
      <p className="text-center text-sm text-neutral-500">
        Already have an account?{" "}
        <Link href="/signin" className={textLink}>
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPassword, null);
  if (state?.ok) {
    return (
      <div className="space-y-5">
        <Notice tone="emerald">
          If an account uses <strong className="font-medium">{state.message}</strong>, we&apos;ve sent it a link to choose a new
          password. The link works for an hour.
        </Notice>
        <p className="text-sm leading-relaxed text-neutral-500">
          Nothing arrived after a few minutes? Check your spam folder, or make sure it&apos;s the address you signed up with.
        </p>
        <p className="text-center text-sm text-neutral-500">
          <Link href="/signin" className={textLink}>
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }
  const f = fieldsOf(state);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className={label}>
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={f.email} className={inputClass} />
      </div>
      <ErrorText state={state} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Sending…" : "Email me a reset link"}
      </button>
      <p className="text-center text-sm text-neutral-500">
        Remembered it?{" "}
        <Link href="/signin" className={textLink}>
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="password" className={label}>
          New password
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          aria-describedby="password-hint"
        />
        <p id="password-hint" className="mt-1 text-xs text-neutral-500">
          At least 8 characters. Saving it signs you out everywhere else{EXTENSION ? ", the browser extension included" : ""}.
        </p>
      </div>
      <div>
        <label htmlFor="confirm_password" className={label}>
          Confirm new password
        </label>
        <PasswordInput
          id="confirm_password"
          name="confirm_password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
        />
      </div>
      <ErrorText state={state} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Saving…" : "Save and sign in"}
      </button>
    </form>
  );
}
