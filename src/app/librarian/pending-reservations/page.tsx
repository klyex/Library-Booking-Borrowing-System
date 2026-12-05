import { connection } from "next/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { ReviewReservationForm } from "@/app/ui/reservation-forms";
import { getReservations, formatReservationDate } from "@/lib/reservations/data";
import { requireRole } from "@/lib/auth/authorization";

export const instant = false;
type SearchParams = Promise<{ q?: string; status?: string; reservation?: string; decision?: string }>;
const statuses = ["requested", "approved", "declined", "cancelled", "fulfilled", "expired"];
const labels: Record<string, string> = { requested: "Requested", approved: "Approved", declined: "Declined", cancelled: "Cancelled", fulfilled: "Fulfilled", expired: "Expired" };
const badge: Record<string, string> = { requested: "bg-amber-100 text-amber-900", approved: "bg-emerald-100 text-emerald-900", declined: "bg-rose-100 text-rose-900", cancelled: "bg-slate-100 text-slate-700", fulfilled: "bg-blue-100 text-blue-900", expired: "bg-slate-100 text-slate-700" };

export default async function PendingReservationsPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const { profile } = await requireRole(["librarian", "administrator"]);
  const params = await searchParams;
  const term = (params.q ?? "").trim().slice(0, 100).toLocaleLowerCase();
  const status = statuses.includes(params.status ?? "") ? params.status! : "";
  const { reservations, error } = await getReservations();
  const reviewedId = /^[0-9a-f-]{36}$/i.test(params.reservation ?? "") ? params.reservation : "";
  const reviewedDecision = params.decision === "approved" || params.decision === "declined" ? params.decision : "";
  const confirmedReview = reservations.find((reservation) => reservation.id === reviewedId && reservation.status === reviewedDecision);
  const filtered = reservations.filter((reservation) => {
    const title = reservation.book_copies?.books?.title ?? "";
    const author = reservation.book_copies?.books?.author ?? "";
    const student = reservation.users?.display_name ?? "";
    const code = reservation.book_copies?.copy_code ?? "";
    return (!status || reservation.status === status) && (!term || `${title} ${author} ${student} ${code}`.toLocaleLowerCase().includes(term));
  });
  return <DashboardShell role={profile.role} displayName={profile.display_name} activeSlug="pending-reservations">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Collection operations</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Reservation requests</h1><p className="mt-2 text-sm leading-6 text-slate-600">Review pending requests and look up reservation history.</p></div>
    {confirmedReview ? <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">{reviewedDecision === "approved" ? "Reservation approved. It is ready for the later pickup workflow." : "Reservation declined. The copy is available again."}</p> : null}
    <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Prototype workflow:</strong> a request holds one physical copy. Approval retains the hold for the later pickup workflow; declining releases it. These rules are provisional and require library approval.</p>
    <form action="/librarian/pending-reservations" className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_14rem_auto] sm:items-end">
      <label className="text-sm font-semibold text-slate-700">Search book, author, copy or student<input name="q" maxLength={100} defaultValue={params.q ?? ""} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue" /></label>
      <label className="text-sm font-semibold text-slate-700">Status<select name="status" defaultValue={status} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue"><option value="">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select></label>
      <button className="min-h-11 rounded-lg bg-library-blue px-4 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Apply filters</button>
    </form>
    {error ? <section role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"><h2 className="font-semibold">Reservation queue unavailable</h2><p className="mt-1">{error}</p></section> : filtered.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold text-slate-900">{reservations.length === 0 ? "No reservation requests yet" : "No requests match these filters"}</h2><p className="mt-2 text-sm text-slate-600">New student requests will appear here.</p></section> : <section aria-label="Reservation queue" className="grid gap-4">{filtered.map((reservation) => {
      const bookTitle = reservation.book_copies?.books?.title ?? "Book record unavailable";
      return <article key={reservation.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-950">{bookTitle}</h2><p className="mt-1 text-sm text-slate-600">{reservation.book_copies?.books?.author ?? ""}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${badge[reservation.status] ?? "bg-slate-100 text-slate-700"}`}>{labels[reservation.status] ?? reservation.status}</span></div>
        <dl className="my-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3"><div><dt className="text-slate-500">Student</dt><dd className="font-medium text-slate-800">{reservation.users?.display_name || "Student account"}</dd></div><div><dt className="text-slate-500">Copy identifier</dt><dd className="font-medium text-slate-800">{reservation.book_copies?.copy_code ?? "Unavailable"}</dd></div><div><dt className="text-slate-500">Requested</dt><dd className="font-medium text-slate-800">{formatReservationDate(reservation.requested_at)}</dd></div>{reservation.reviewed_at ? <div><dt className="text-slate-500">Reviewed</dt><dd className="font-medium text-slate-800">{formatReservationDate(reservation.reviewed_at)}</dd></div> : null}</dl>
        <ReviewReservationForm reservationId={reservation.id} bookTitle={bookTitle} status={reservation.status} />
      </article>;
    })}</section>}
  </DashboardShell>;
}
