"use client";

import { logoutAction } from "@/app/actions/auth";
import { useConfirmSubmit } from "@/app/ui/confirmation-dialog";

export function LogoutButton({ variant = "default" }: { variant?: "default" | "menu" }) {
  const confirmation = useConfirmSubmit();
  const menuItem = variant === "menu";
  return (
    <><form action={logoutAction} onSubmit={(event) => confirmation.request(event, { title: "Sign out?", description: "You will be signed out of your Library Desk account. You can sign in again anytime.", cancelLabel: "Stay signed in", confirmLabel: "Sign out", variant: "primary" })}>
      <button type="submit" role={menuItem ? "menuitem" : undefined} className={menuItem ? "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50 hover:text-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700" : "min-h-10 rounded-md border border-slate-400 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-100"}>
        {menuItem ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0"><path d="M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H10" /><path d="M13 8l4 4-4 4M17 12H9" /></svg> : null}
        <span>Sign out</span>
      </button>
    </form>{confirmation.dialog}</>
  );
}
