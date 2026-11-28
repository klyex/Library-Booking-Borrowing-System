"use client";

import { useActionState } from "react";
import {
  replaceTemporaryPasswordAction,
  type PasswordChangeState,
} from "@/app/actions/password";

const initialState: PasswordChangeState = {};

export function PasswordChangeForm() {
  const [state, action, pending] = useActionState(replaceTemporaryPasswordAction, initialState);
  return (
    <form action={action} className="grid gap-5" aria-busy={pending}>
      <div className="grid gap-1.5">
        <label htmlFor="currentPassword" className="text-sm font-medium">Temporary password</label>
        <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required className="min-h-11 rounded-md border border-slate-400 px-3 text-base outline-offset-2 focus:outline-2 focus:outline-blue-700" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="newPassword" className="text-sm font-medium">New password</label>
        <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={12} required className="min-h-11 rounded-md border border-slate-400 px-3 text-base outline-offset-2 focus:outline-2 focus:outline-blue-700" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="confirmPassword" className="text-sm font-medium">Confirm new password</label>
        <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} required className="min-h-11 rounded-md border border-slate-400 px-3 text-base outline-offset-2 focus:outline-2 focus:outline-blue-700" />
      </div>
      <p aria-live="polite" className="min-h-6 text-sm">
        {pending ? <span role="status">Updating password…</span> : null}
        {state.error ? <span role="alert" className="text-red-700">{state.error}</span> : null}
      </p>
      <button disabled={pending} className="min-h-11 rounded-md bg-blue-800 px-4 font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
        {pending ? "Updating…" : "Replace temporary password"}
      </button>
    </form>
  );
}
