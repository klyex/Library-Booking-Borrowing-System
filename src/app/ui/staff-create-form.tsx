"use client";

import { useActionState } from "react";
import { createLibrarianAction, type StaffCreateState } from "@/app/actions/staff";

const initialState: StaffCreateState = {};

export function StaffCreateForm() {
  const [state, action, pending] = useActionState(createLibrarianAction, initialState);
  return (
    <form action={action} className="grid gap-4 rounded-lg border border-slate-300 bg-white p-5" aria-busy={pending}>
      <h2 className="text-lg font-semibold">Create librarian account</h2>
      <div className="grid gap-1.5">
        <label htmlFor="displayName" className="text-sm font-medium">Display name</label>
        <input id="displayName" name="displayName" autoComplete="name" required minLength={1} maxLength={120} className="min-h-11 rounded-md border border-slate-400 px-3 text-base outline-offset-2 focus:outline-2 focus:outline-blue-700" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">Account email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="min-h-11 rounded-md border border-slate-400 px-3 text-base outline-offset-2 focus:outline-2 focus:outline-blue-700" />
      </div>
      <p className="text-sm text-slate-600">Only an administrator can create librarian accounts. A temporary password is shown once after creation; the new librarian must replace it before normal access.</p>
      {pending ? <p role="status" className="text-sm">Creating account…</p> : null}
      {state.error ? <p role="alert" className="text-sm text-red-700">{state.error}</p> : null}
      {state.success ? <p role="status" className="text-sm text-green-800">{state.success}</p> : null}
      {state.temporaryPassword ? (
        <div className="grid gap-2 rounded-md border border-amber-400 bg-amber-50 p-4">
          <label htmlFor="temporary-password" className="font-semibold text-amber-950">One-time temporary password</label>
          <output id="temporary-password" className="select-all break-all rounded bg-white p-3 font-mono text-sm text-slate-950" aria-live="polite">{state.temporaryPassword}</output>
          <p className="text-sm text-amber-950">Copy it now and share it only with the account owner through a private channel. It is not saved by this page.</p>
        </div>
      ) : null}
      <button disabled={pending} className="min-h-11 rounded-md bg-blue-800 px-4 font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
        {pending ? "Creating…" : "Create librarian account"}
      </button>
    </form>
  );
}
