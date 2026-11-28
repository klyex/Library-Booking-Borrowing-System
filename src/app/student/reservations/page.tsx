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
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Your activity</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">My reservations</h1><p className="mt-2 text-sm leading-6 text-slate-600">Review your request status and important dates. Dates are shown in UTC.</p></div>
    <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Prototype workflow:</strong> reservations target physical copies. Cancellation is allowed while a request is Requested or Approved. These rules are provisional and require library approval before operational use.</p>
    {confirmedCancellation ? <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Reservation cancelled. The copy is available again.</p> : null}
    {error ? <section role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"><h2 className="font-semibold">Reservations unavailable</h2><p className="mt-1">{error}</p><Link href="/student/reservations" className="mt-3 inline-block font-semibold underline">Try again</Link></section> : reservations.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold text-slate-900">No reservation requests yet</h2><p className="mt-2 text-sm text-slate-600">Browse the catalog to request an available copy.</p><Link href="/student/catalog" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white">Browse catalog</Link></section> : <section aria-label="Your reservation history" className="grid gap-4">{reservations.map((reservation) => <article key={reservation.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-950">{reservation.book_copies?.books?.title ?? "Book record unavailable"}</h2><p className="mt-1 text-sm text-slate-600">{reservation.book_copies?.books?.author ?? ""}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${badge[reservation.status] ?? "bg-slate-100 text-slate-700"}`}>{labels[reservation.status] ?? reservation.status}</span></div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-slate-500">Copy identifier</dt><dd className="font-medium text-slate-800">{reservation.book_copies?.copy_code ?? "Unavailable"}</dd></div><div><dt className="text-slate-500">Requested</dt><dd className="font-medium text-slate-800">{formatReservationDate(reservation.requested_at)}</dd></div><div><dt className="text-slate-500">Reviewed</dt><dd className="font-medium text-slate-800">{formatReservationDate(reservation.reviewed_at)}</dd></div><div><dt className="text-slate-500">Cancelled</dt><dd className="font-medium text-slate-800">{formatReservationDate(reservation.cancelled_at)}</dd></div></dl>
      <CancelReservationForm reservationId={reservation.id} status={reservation.status} />
    </article>)}</section>}
  </DashboardShell>;
}
