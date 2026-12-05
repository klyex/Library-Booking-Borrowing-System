"use client";

import { useActionState } from "react";
import { createBookLoanAction, returnBookLoanAction, type BorrowingActionState } from "@/app/actions/borrowings";
import { useConfirmSubmit } from "@/app/ui/confirmation-dialog";

const initialState: BorrowingActionState = {};
const inputClass = "mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue";
const buttonClass = "inline-flex min-h-10 items-center justify-center rounded-lg bg-library-blue px-4 py-2 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue disabled:opacity-60";

function Feedback({ state }: { state: BorrowingActionState }) {
  if (!state.error && !state.success) return null;
  return <p role={state.error ? "alert" : "status"} className={`mt-2 rounded-lg px-3 py-2 text-sm ${state.error ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>{state.error ?? state.success}</p>;
}

export function BorrowingForm({ reservationId, title }: { reservationId: string; title?: string }) {
  const [state, formAction, pending] = useActionState(createBookLoanAction, initialState);
  const confirmation = useConfirmSubmit();
  return <><form action={formAction} onSubmit={(event) => { const form = event.currentTarget; const localInput = form.elements.namedItem("dueLocal") as HTMLInputElement; const utcInput = form.elements.namedItem("dueAt") as HTMLInputElement; if (!localInput.value) { event.preventDefault(); return; } const dueDate = new Date(localInput.value); if (Number.isNaN(dueDate.getTime())) { event.preventDefault(); return; } utcInput.value = dueDate.toISOString(); confirmation.request(event, { title: "Confirm book pickup?", description: `Record this approved reservation as borrowed${title ? ` for “${title}”` : ""}. The selected return deadline will be stored in UTC.`, cancelLabel: "Go back", confirmLabel: "Record borrowing", variant: "primary", context: title }); }} className="grid gap-2 sm:grid-cols-[minmax(14rem,1fr)_auto] sm:items-end">
    <input type="hidden" name="reservationId" value={reservationId} />
    <input type="hidden" name="dueAt" value="" />
    <label className="text-xs font-semibold text-slate-600">Return deadline (local time on this device)
      <input className={inputClass} name="dueLocal" type="datetime-local" step="1" required />
    </label>
    <button className={buttonClass} disabled={pending}>{pending ? "Recording…" : "Record borrowing"}</button>
    <p className="text-xs leading-5 text-slate-500 sm:col-span-2">The deadline is stored in UTC. Choose it using the approved library rule. No borrowing duration is configured or assumed.</p>
    <div className="sm:col-span-2"><Feedback state={state} /></div>
  </form>{confirmation.dialog}</>;
}

export function ReturnForm({ borrowingId, title }: { borrowingId: string; title: string }) {
  const [state, formAction, pending] = useActionState(returnBookLoanAction, initialState);
  const confirmation = useConfirmSubmit();
  return <><form action={formAction} onSubmit={(event) => confirmation.request(event, { title: "Record this return?", description: `Record the return of “${title}”. The borrowing history will remain available.`, cancelLabel: "Keep loan open", confirmLabel: "Record return", variant: "primary", context: title })}>
    <input type="hidden" name="borrowingId" value={borrowingId} />
    <button className="min-h-10 rounded-lg border border-library-blue px-3 text-sm font-semibold text-library-blue hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue" disabled={pending}>{pending ? "Recording…" : "Record return"}</button>
    <Feedback state={state} />
  </form>{confirmation.dialog}</>;
}
