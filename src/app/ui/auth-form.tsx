"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction, type AuthFormState } from "@/app/actions/auth";
import { PasswordInput } from "@/app/ui/password-input";

const initialState: AuthFormState = {};

function Feedback({ state, pending }: { state: AuthFormState; pending: boolean }) {
  return (
    <div aria-live="polite" className="min-h-6 text-sm">
      {pending ? <p role="status" className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-library-navy">Please wait…</p> : null}
      {state.error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-red-800">{state.error}</p> : null}
      {state.success ? <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-green-900">{state.success}</p> : null}
    </div>
  );
}

function Field({
  id, label, type = "text", autoComplete, icon,
}: {
  id: string; label: string; type?: "text" | "email"; autoComplete?: string; icon: "person" | "email";
}) {
  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-slate-400" aria-hidden="true">
          {icon === "email" ? (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-3.3 3.1-5 7-5s6.3 1.7 7 5" /></svg>
          )}
        </span>
        <input id={id} name={id} type={type} required autoComplete={autoComplete} className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-3 text-base text-slate-950 shadow-sm outline-none transition focus:border-library-blue focus:ring-4 focus:ring-blue-100 motion-reduce:transition-none" />
      </div>
    </div>
  );
}

export function LoginForm({ message }: { message?: string }) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  return (
    <form action={action} className="grid gap-5" aria-busy={pending}>
      {message ? <p role="status" className="rounded-md bg-blue-50 p-3 text-sm text-blue-950">{message}</p> : null}
      <Field id="email" label="Email address" type="email" autoComplete="email" icon="email" />
      <PasswordInput id="password" label="Password" autoComplete="current-password" />
      <Feedback state={state} pending={pending} />
      <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-library-blue px-4 py-3 font-bold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-navy disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none">
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-slate-600">New student? <Link className="font-semibold text-library-blue underline decoration-blue-200 underline-offset-4 hover:text-library-navy" href="/register">Create an account</Link></p>
    </form>
  );
}

export function RegistrationForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);
  return (
    <form action={action} className="grid gap-4" aria-busy={pending}>
      <Field id="displayName" label="Display name" autoComplete="name" icon="person" />
      <Field id="email" label="Student email" type="email" autoComplete="email" icon="email" />
      <PasswordInput id="password" label="Password" autoComplete="new-password" minLength={8} />
      <p className="-mt-2 text-xs leading-5 text-slate-500">Use at least 8 characters.</p>
      <PasswordInput id="confirmPassword" label="Confirm password" autoComplete="new-password" minLength={8} />
      <p className="text-xs leading-5 text-slate-500">Only student accounts can register here. Email confirmation is required before sign-in.</p>
      <Feedback state={state} pending={pending} />
      <button type="submit" disabled={pending} className="mt-1 inline-flex min-h-12 items-center justify-center rounded-xl bg-library-blue px-4 py-3 font-bold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-navy disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none">
        {pending ? "Creating account…" : "Create student account"}
      </button>
      <p className="pt-1 text-center text-sm text-slate-600">Already registered? <Link className="font-semibold text-library-blue underline decoration-blue-200 underline-offset-4 hover:text-library-navy" href="/login">Sign in</Link></p>
    </form>
  );
}
