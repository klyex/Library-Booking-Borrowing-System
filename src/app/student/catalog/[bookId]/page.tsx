import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { availableCopyCount, getCatalogBooks } from "@/lib/catalog/data";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { RequestReservationForm } from "@/app/ui/reservation-forms";

export const instant = false;

export default async function StudentBookDetailsPage({ params }: { params: Promise<{ bookId: string }> }) {
  await connection();
  const { profile } = await requireRole(["student"]);
  const { bookId } = await params;
  const { books, error } = await getCatalogBooks();
  if (error) return <DashboardShell role="student" displayName={profile.display_name} activeSlug="catalog"><section role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">Book details could not be loaded. <Link className="font-semibold underline" href="/student/catalog">Return to catalog</Link></section></DashboardShell>;
  const book = books.find((entry) => entry.id === bookId);
  if (!book) notFound();
  const available = availableCopyCount(book);
  const unavailable = book.book_copies.length - available;
  return <DashboardShell role="student" displayName={profile.display_name} activeSlug="catalog">
    <Link href="/student/catalog" className="text-sm font-semibold text-library-navy underline underline-offset-4 hover:text-library-blue">← Back to catalog</Link>
    <article className="mt-5 max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"><p className="break-words text-xs font-bold uppercase tracking-[0.14em] text-library-blue">{book.category || "Uncategorized"}</p><h1 className="mt-3 break-words text-3xl font-bold leading-tight tracking-tight text-slate-950">{book.title}</h1><p className="mt-2 break-words text-lg text-slate-600">by {book.author}</p><dl className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2"><div><dt className="text-sm text-slate-500">Available copies</dt><dd className="mt-1 text-2xl font-bold text-emerald-800">{available}</dd></div><div><dt className="text-sm text-slate-500">Other copies</dt><dd className="mt-1 text-2xl font-bold text-slate-900">{unavailable}</dd></div></dl><div className="mt-8 rounded-2xl bg-slate-50 p-4"><h2 className="font-semibold text-slate-900">Reservation request</h2>{available > 0 ? <div className="mt-3"><RequestReservationForm bookId={book.id} /></div> : <p className="mt-2 text-sm text-slate-600">No copies are currently available to request.</p>}</div><p className="mt-4 text-xs leading-5 text-slate-500">The prototype reserves one physical copy and requires staff review. These rules are provisional pending library approval.</p></article>
  </DashboardShell>;
}
