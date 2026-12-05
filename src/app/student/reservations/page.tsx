import Link from "next/link";
import { connection } from "next/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { CancelReservationForm } from "@/app/ui/reservation-forms";
import { getReservations, formatReservationDate } from "@/lib/reservations/data";
import { requireRole } from "@/lib/auth/authorization";

export const instant = false;

const labels: Record<string, string> = { requested: "Requested", approved: "Approved", declined: "Declined", cancelled: "Cancelled", fulfilled: "Fulfilled", expired: "Expired" };
const badge: Record<string, string> = { requested: "bg-amber-100 text-amber-900", approved: "bg-emerald-100 text-emerald-900", declined: "bg-rose-100 text-rose-900", cancelled: "bg-slate-100 text-slate-700", fulfilled: "bg-blue-100 text-blue-900", expired: "bg-slate-100 text-slate-700" };

export default async function StudentReservationsPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  await connection();
  const { profile } = await requireRole(["student"]);
  const { reservations, error } = await getReservations();
  const params = await searchParams;
  const cancelledId = /^[0-9a-f-]{36}$/i.test(params.cancelled ?? "") ? params.cancelled : "";
  const confirmedCancellation = reservations.some((reservation) => reservation.id === cancelledId && reservation.status === "cancelled");
  return <DashboardShell role="student" displayName={profile.display_name} activeSlug="reservations">
    <div className="mb-5 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Your activity</p><h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">My reservations</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Review your request status and important dates. Dates are shown in UTC.</p></div>{!error ? <p className="shrink-0 text-xs font-medium text-slate-500">{reservations.length} {reservations.length === 1 ? "reservation" : "reservations"}</p> : null}</div>
    <p className="mb-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-950"><strong>Prototype workflow:</strong> reservations target physical copies. Cancellation is allowed while a request is Requested or Approved. These rules are provisional and require library approval before operational use.</p>
    {confirmedCancellation ? <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Reservation cancelled. The copy is available again.</p> : null}
    {error ? <section role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"><h2 className="font-semibold">Reservations unavailable</h2><p className="mt-1">{error}</p><Link href="/student/reservations" className="mt-3 inline-block font-semibold underline">Try again</Link></section> : reservations.length === 0 ? <section role="status" className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-center"><h2 className="font-semibold text-slate-900">No reservation requests yet</h2><p className="mt-2 text-sm text-slate-600">Browse the catalog to request an available copy.</p><Link href="/student/catalog" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-library-blue px-5 text-sm font-bold text-white shadow-sm hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Browse catalog</Link></section> : <section aria-label="Your reservation history" className="grid gap-3 lg:grid-cols-2">{reservations.map((reservation) => <article key={reservation.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="break-words text-lg font-bold leading-6 text-slate-950">{reservation.book_copies?.books?.title ?? "Book record unavailable"}</h2><p className="mt-1 break-words text-sm text-slate-600">{reservation.book_copies?.books?.author ?? ""}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${badge[reservation.status] ?? "bg-slate-100 text-slate-700"}`}>{labels[reservation.status] ?? reservation.status}</span></div>
      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm"><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Copy identifier</dt><dd className="mt-1 break-words font-medium text-slate-800">{reservation.book_copies?.copy_code ?? "Unavailable"}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Requested</dt><dd className="mt-1 break-words font-medium text-slate-800">{formatReservationDate(reservation.requested_at)}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Reviewed</dt><dd className="mt-1 break-words font-medium text-slate-800">{formatReservationDate(reservation.reviewed_at)}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Cancelled</dt><dd className="mt-1 break-words font-medium text-slate-800">{formatReservationDate(reservation.cancelled_at)}</dd></div></dl>
      <div className="mt-auto pt-4"><CancelReservationForm reservationId={reservation.id} status={reservation.status} /></div>
    </article>)}</section>}
  </DashboardShell>;
}
