"use client";

import { useActionState } from "react";
import { inviteStaffAction, type StaffInviteState } from "@/app/actions/staff";

const initialState: StaffInviteState = {};

export function StaffInviteForm() {
  const [state, action, pending] = useActionState(inviteStaffAction, initialState);
  return (
    <form action={action} className="grid max-w-xl gap-4 rounded-lg border border-slate-300 bg-white p-5" aria-busy={pending}>
      <h2 className="text-lg font-semibold">Invite a staff account</h2>
      <div className="grid gap-1.5">
        <label htmlFor="staff-email" className="text-sm font-medium">Staff email</label>
        <input id="staff-email" name="email" type="email" autoComplete="email" required className="min-h-11 rounded-md border border-slate-400 px-3 text-base outline-offset-2 focus:outline-2 focus:outline-blue-700" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="staff-role" className="text-sm font-medium">Role</label>
        <select id="staff-role" name="role" defaultValue="librarian" className="min-h-11 rounded-md border border-slate-400 bg-white px-3 text-base">
          <option value="librarian">Librarian</option>
          <option value="administrator">Administrator</option>
        </select>
      </div>
      <p className="text-sm text-slate-600">Email delivery needs an approved SMTP service. The selected role is assigned through the protected database function.</p>
      <div aria-live="polite" className="min-h-6 text-sm">
        {pending ? <p role="status">Sending invitation…</p> : null}
        {state.error ? <p role="alert" className="text-red-700">{state.error}</p> : null}
        {state.success ? <p role="status" className="text-green-800">{state.success}</p> : null}
      </div>
      <button disabled={pending} className="min-h-11 rounded-md bg-blue-800 px-4 font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
        {pending ? "Sending…" : "Send staff invitation"}
      </button>
    </form>
  );
}
