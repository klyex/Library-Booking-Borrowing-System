import Link from "next/link";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { availableCopyCount, getCatalogBooks } from "@/lib/catalog/data";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { RequestReservationForm } from "@/app/ui/reservation-forms";

type SearchParams = Promise<{ q?: string; category?: string; availability?: string; reservation?: string }>;

export const instant = false;

export default async function StudentCatalogPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const { profile } = await requireRole(["student"]);
  const params = await searchParams;
  const reservationId = /^[0-9a-f-]{36}$/i.test(params.reservation ?? "") ? params.reservation! : "";
  let submittedReservation = false;
  if (reservationId) {
    const supabase = await createClient();
    const { data } = await supabase.from("reservations").select("id").eq("id", reservationId).eq("student_id", profile.id).eq("status", "requested").maybeSingle();
    submittedReservation = Boolean(data);
  }
  const query = (params.q ?? "").trim().slice(0, 100);
  const category = params.category ?? "";
  const availability = params.availability === "available" || params.availability === "unavailable" ? params.availability : "";
  const { books, error } = await getCatalogBooks();
  const categories = [...new Set(books.map((book) => book.category).filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b));
  const filtered = books.filter((book) => {
    const matchesText = !query || `${book.title} ${book.author}`.toLocaleLowerCase().includes(query.toLocaleLowerCase());
    const matchesCategory = !category || book.category === category;
    const hasCopies = availableCopyCount(book) > 0;
    const matchesAvailability = !availability || (availability === "available" ? hasCopies : !hasCopies);
    return matchesText && matchesCategory && matchesAvailability;
  });

  return <DashboardShell role="student" displayName={profile.display_name} activeSlug="catalog">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Collection</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Book catalog</h1><p className="mt-2 text-sm leading-6 text-slate-600">Search the active catalog and check current copy availability.</p></div>
    {submittedReservation ? <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Reservation request submitted. Its status is Requested until staff review it.</p> : null}
    <form action="/student/catalog" className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_minmax(10rem,0.7fr)_minmax(10rem,0.7fr)_auto] lg:items-end">
      <label className="text-sm font-semibold text-slate-700">Title or author<input className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700" type="search" name="q" maxLength={100} defaultValue={query} placeholder="Search the catalog" /></label>
      <label className="text-sm font-semibold text-slate-700">Category<select className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700" name="category" defaultValue={category}><option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <label className="text-sm font-semibold text-slate-700">Availability<select className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700" name="availability" defaultValue={availability}><option value="">All books</option><option value="available">Available copies</option><option value="unavailable">No available copies</option></select></label>
      <button className="min-h-11 rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">Search</button>
    </form>
    {error ? <section role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"><h2 className="font-semibold">Catalog unavailable</h2><p className="mt-1">{error}</p><Link className="mt-3 inline-block font-semibold underline" href="/student/catalog">Try again</Link></section> : filtered.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold text-slate-900">{books.length === 0 ? "No books are listed yet" : "No books match these filters"}</h2><p className="mt-2 text-sm text-slate-600">Try another title, author, category, or availability filter.</p></section> : <section aria-label="Catalog results" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((book) => {
      const count = availableCopyCount(book);
      return <article key={book.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-teal-800">{book.category || "Uncategorized"}</p><h2 className="mt-2 text-xl font-bold text-slate-950">{book.title}</h2><p className="mt-1 text-sm text-slate-600">by {book.author}</p>
        <p className="mt-4 text-sm text-slate-700"><strong>{count}</strong> available {count === 1 ? "copy" : "copies"}</p>
        <div className="mt-auto grid gap-4 pt-5"><Link href={`/student/catalog/${book.id}`} className="w-fit font-semibold text-teal-900 underline decoration-teal-300 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">View details</Link>{count > 0 ? <RequestReservationForm bookId={book.id} /> : <p className="text-sm font-medium text-slate-500">No copies are currently available.</p>}</div>
      </article>;
    })}</section>}
  </DashboardShell>;
}
