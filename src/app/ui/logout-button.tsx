"use client";

import { logoutAction } from "@/app/actions/auth";
import { useConfirmSubmit } from "@/app/ui/confirmation-dialog";

export function LogoutButton() {
  const confirmation = useConfirmSubmit();
  return (
    <><form action={logoutAction} onSubmit={(event) => confirmation.request(event, { title: "Sign out?", description: "You will be signed out of your Library Desk account. You can sign in again anytime.", cancelLabel: "Stay signed in", confirmLabel: "Sign out", variant: "primary" })}>
      <button className="min-h-10 rounded-md border border-slate-400 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-100">
        Sign out
      </button>
    </form>{confirmation.dialog}</>
  );
}
