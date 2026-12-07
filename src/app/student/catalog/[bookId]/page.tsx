import Link from "next/link";
import Image from "next/image";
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
    <div className="mx-auto max-w-2xl"><Link href="/student/catalog" className="text-sm font-semibold text-library-navy underline underline-offset-4 hover:text-library-blue">← Back to catalog</Link>
    <article className="mt-4 w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mt-5 sm:p-7"><div className="flex flex-col gap-5 sm:flex-row"><div className="relative grid h-56 w-40 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-center text-xs text-slate-500">{book.cover_url ? <Image src={book.cover_url} alt={`Cover of ${book.title}`} fill unoptimized sizes="160px" className="object-cover" /> : <span className="px-4">No cover image</span>}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-3"><p className="min-w-0 break-words text-xs font-bold uppercase tracking-[0.14em] text-library-blue">{book.category || "Uncategorized"}</p><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${available > 0 ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>{available > 0 ? "Available" : "Unavailable"}</span></div><h1 className="mt-3 break-words text-[1.375rem] font-bold leading-7 tracking-tight text-slate-950 sm:text-[1.75rem] sm:leading-8">{book.title}</h1><p className="mt-1 break-words text-base leading-6 text-slate-600">by {book.author}</p>{book.description ? <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-700">{book.description}</p> : null}</div></div><dl className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4"><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Available copies</dt><dd className="mt-1 text-xl font-bold text-emerald-800">{available}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Other copies</dt><dd className="mt-1 text-xl font-bold text-slate-900">{unavailable}</dd></div></dl><div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4"><h2 className="font-semibold text-slate-900">Reservation request</h2>{available > 0 ? <div className="mt-3"><RequestReservationForm bookId={book.id} showNotice={false} className="w-full sm:w-auto" /></div> : <p className="mt-2 text-sm leading-5 text-slate-700">No copies are currently available to request.</p>}<p className="mt-3 text-xs leading-5 text-blue-950">Each request reserves one available physical copy and requires staff approval before pickup. These rules are provisional pending library approval.</p></div></article></div>
  </DashboardShell>;
}
