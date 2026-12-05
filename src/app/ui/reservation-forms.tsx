"use client";

import { useActionState } from "react";
import { cancelReservationAction, requestReservationAction, reviewReservationAction, type ReservationActionState } from "@/app/actions/reservations";
import { useConfirmSubmit } from "@/app/ui/confirmation-dialog";

const initialState: ReservationActionState = {};
const buttonClass = "inline-flex min-h-10 items-center justify-center rounded-lg bg-library-blue px-4 py-2 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue disabled:opacity-60";
const requestButtonClass = "inline-flex min-h-10 items-center justify-center rounded-xl bg-library-blue px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue disabled:opacity-60";

function Feedback({ state }: { state: ReservationActionState }) {
  if (!state.error && !state.success) return null;
  return <p role={state.error ? "alert" : "status"} className={`mt-2 rounded-lg px-3 py-2 text-sm ${state.error ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>{state.error ?? state.success}</p>;
}

export function RequestReservationForm({ bookId, className = "", formClassName = "", showNotice = true }: { bookId: string; className?: string; formClassName?: string; showNotice?: boolean }) {
  const [state, action, pending] = useActionState(requestReservationAction, initialState);
  const confirmation = useConfirmSubmit();
  return <><form action={action} onSubmit={(event) => confirmation.request(event, { title: "Request this book?", description: "One available physical copy will be reserved for you. Your request requires staff approval before pickup.", cancelLabel: "Go back", confirmLabel: "Confirm request", variant: "primary" })} className={`min-w-0 ${formClassName}`}>
    <input type="hidden" name="bookId" value={bookId} />
    <button className={`${requestButtonClass} ${className}`} disabled={pending}>{pending ? "Requesting…" : "Request copy"}</button>
    {showNotice ? <p className="mt-2 text-xs leading-5 text-slate-500">Prototype workflow: one available physical copy is assigned to this request. Staff review it before pickup.</p> : null}
    <Feedback state={state} />
  </form>{confirmation.dialog}</>;
}

export function CancelReservationForm({ reservationId, status }: { reservationId: string; status: string }) {
  const [state, action, pending] = useActionState(cancelReservationAction, initialState);
  const confirmation = useConfirmSubmit();
  if (status !== "requested" && status !== "approved") return <Feedback state={state} />;
  return <><form action={action} onSubmit={(event) => confirmation.request(event, { title: "Cancel reservation?", description: "Your reservation will be cancelled, and the physical copy will become available to other students.", cancelLabel: "Keep reservation", confirmLabel: "Cancel reservation", variant: "destructive" })} className="mt-3">
    <input type="hidden" name="reservationId" value={reservationId} />
    <button className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue" disabled={pending}>{pending ? "Cancelling…" : "Cancel reservation"}</button>
    <Feedback state={state} />
  </form>{confirmation.dialog}</>;
}

export function ReviewReservationForm({ reservationId, bookTitle, status }: { reservationId: string; bookTitle: string; status: string }) {
  const [state, action, pending] = useActionState(reviewReservationAction, initialState);
  const confirmation = useConfirmSubmit();
  if (status !== "requested") return <div><p className="text-sm text-slate-500">No review action is available for this status.</p><Feedback state={state} /></div>;
  return <><form action={action} onSubmit={(event) => confirmation.request(event, (submitter) => { const approved = submitter?.value === "approved"; return { title: approved ? "Approve reservation?" : "Decline reservation?", description: approved ? `Approve the reservation for “${bookTitle}” and keep the copy ready for pickup?` : `Decline the reservation for “${bookTitle}”? The physical copy will become available again.`, cancelLabel: "Go back", confirmLabel: approved ? "Approve reservation" : "Decline reservation", variant: approved ? "primary" : "destructive", context: bookTitle }; })} className="flex flex-wrap gap-2">
    <input type="hidden" name="reservationId" value={reservationId} />
    <button className={buttonClass} name="decision" value="approved" disabled={pending}>{pending ? "Saving…" : "Approve"}</button>
    <button className="min-h-10 rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700" name="decision" value="declined" disabled={pending}>{pending ? "Saving…" : "Decline"}</button>
    <div className="basis-full"><Feedback state={state} /></div>
  </form>{confirmation.dialog}</>;
}
