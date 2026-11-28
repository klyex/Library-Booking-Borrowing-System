"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction, type AuthFormState } from "@/app/actions/auth";

const initialState: AuthFormState = {};

function Feedback({ state, pending }: { state: AuthFormState; pending: boolean }) {
  return (
    <div aria-live="polite" className="min-h-6 text-sm">
      {pending ? <p role="status" className="text-slate-600">Working…</p> : null}
      {state.error ? <p role="alert" className="text-red-700">{state.error}</p> : null}
      {state.success ? <p role="status" className="text-green-800">{state.success}</p> : null}
    </div>
  );
}

function Field({
  id, label, type = "text", autoComplete, minLength,
}: {
  id: string; label: string; type?: string; autoComplete?: string; minLength?: number;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-800">{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        required
        autoComplete={autoComplete}
        minLength={minLength}
        className="min-h-11 rounded-md border border-slate-400 bg-white px-3 text-base text-slate-950 outline-offset-2 focus:outline-2 focus:outline-blue-700"
      />
    </div>
  );
}

export function LoginForm({ message }: { message?: string }) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  return (
    <form action={action} className="grid gap-5" aria-busy={pending}>
      {message ? <p role="status" className="rounded-md bg-blue-50 p-3 text-sm text-blue-950">{message}</p> : null}
      <Field id="email" label="Email" type="email" autoComplete="email" />
      <Field id="password" label="Password" type="password" autoComplete="current-password" />
      <Feedback state={state} pending={pending} />
      <button disabled={pending} className="min-h-11 rounded-md bg-blue-800 px-4 font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-sm text-slate-700">New student? <Link className="font-semibold text-blue-800 underline" href="/register">Create an account</Link></p>
    </form>
  );
}

export function RegistrationForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);
  return (
    <form action={action} className="grid gap-5" aria-busy={pending}>
      <Field id="displayName" label="Display name" autoComplete="name" />
      <Field id="email" label="Student email" type="email" autoComplete="email" />
      <Field id="password" label="Password" type="password" autoComplete="new-password" minLength={8} />
      <Field id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" minLength={8} />
      <p className="text-sm text-slate-600">Student accounts are created with the student role. Staff accounts are invited by an administrator.</p>
      <Feedback state={state} pending={pending} />
      <button disabled={pending} className="min-h-11 rounded-md bg-blue-800 px-4 font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
        {pending ? "Creating account…" : "Create student account"}
      </button>
      <p className="text-sm text-slate-700">Already registered? <Link className="font-semibold text-blue-800 underline" href="/login">Sign in</Link></p>
    </form>
  );
}
