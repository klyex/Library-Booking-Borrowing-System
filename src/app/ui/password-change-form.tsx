"use client";

import { useActionState, useState } from "react";
import {
  changePasswordAction,
  replaceTemporaryPasswordAction,
  type PasswordChangeState,
} from "@/app/actions/password";
import { PasswordInput } from "@/app/ui/password-input";
import { ActionFeedback } from "@/app/ui/action-feedback";

const initialState: PasswordChangeState = {};

export function PasswordChangeForm({ mode = "temporary" }: { mode?: "temporary" | "account" }) {
  const actionHandler = mode === "account" ? changePasswordAction : replaceTemporaryPasswordAction;
  const [state, action, pending] = useActionState(actionHandler, initialState);
  const [clientError, setClientError] = useState<string | null>(null);
  return (
    <form action={action} onSubmit={(event) => {
      const form = event.currentTarget;
      const current = form.elements.namedItem("currentPassword") as HTMLInputElement | null;
      const next = form.elements.namedItem("newPassword") as HTMLInputElement | null;
      const confirmation = form.elements.namedItem("confirmPassword") as HTMLInputElement | null;
      if (!current?.value || !next?.value || next.value.length < 12 || next.value !== confirmation?.value || next.value === current.value) {
        event.preventDefault();
        setClientError(next?.value === current?.value ? "Choose a new password different from your current password." : next?.value !== confirmation?.value ? "The new passwords do not match." : next?.value && next.value.length < 12 ? "Use a new password with at least 12 characters." : "Enter all password fields.");
      } else {
        setClientError(null);
      }
    }} className="grid gap-5" aria-busy={pending}>
      <PasswordInput id="currentPassword" label={mode === "temporary" ? "Temporary password" : "Current password"} autoComplete="current-password" />
      <PasswordInput id="newPassword" label="New password" autoComplete="new-password" minLength={12} />
      <PasswordInput id="confirmPassword" label="Confirm new password" autoComplete="new-password" minLength={12} />
      <div aria-live="polite" className="min-h-6 text-sm">{pending ? <span role="status">Updating password…</span> : null}{clientError ? <span role="alert" className="text-red-700">{clientError}</span> : null}{!clientError ? <ActionFeedback state={state} pending={pending} /> : null}</div>
      <button type="submit" disabled={pending} className="min-h-11 w-full rounded-xl bg-library-blue px-4 font-semibold text-white hover:bg-library-blue-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue sm:w-auto sm:justify-self-end">
        {pending ? "Updating…" : mode === "temporary" ? "Replace temporary password" : "Update password"}
      </button>
    </form>
  );
}
