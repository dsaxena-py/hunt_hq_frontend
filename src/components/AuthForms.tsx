"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";

import { signIn, signUp } from "@/app/auth-actions";
import { legal } from "@/lib/legal";
import type { ActionResult } from "@/lib/types";

import { buttonClass, inputClass } from "./ui";

const label = "mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300";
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
      {params.get("expired") && !state && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          Your session ended. Please sign in again.
        </p>
      )}
      <input type="hidden" name="next" value={params.get("next") ?? "/"} />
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
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </div>
      <ErrorText state={state} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-neutral-500">
        New to Hunt HQ?{" "}
        <Link href="/signup" className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900 dark:text-neutral-100">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, null);
  const f = fieldsOf(state);
  return (
    <form action={action} className="space-y-4">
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
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          aria-describedby="password-hint"
          className={inputClass}
        />
        <p id="password-hint" className="mt-1 text-xs text-neutral-500">
          At least 8 characters.
        </p>
      </div>
      <div>
        <label htmlFor="confirm_password" className={label}>
          Confirm password
        </label>
        <input
          id="confirm_password"
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          className={inputClass}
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
        <Link href="/signin" className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900 dark:text-neutral-100">
          Sign in
        </Link>
      </p>
    </form>
  );
}
