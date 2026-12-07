import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { availableCopyCount, getCatalogBooks } from "@/lib/catalog/data";
import { mergeCategories } from "@/lib/catalog/categories";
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
  const categories = mergeCategories(books.map((book) => book.category));
  const filtered = books.filter((book) => {
    const matchesText = !query || `${book.title} ${book.author}`.toLocaleLowerCase().includes(query.toLocaleLowerCase());
    const matchesCategory = !category || book.category?.trim().toLocaleLowerCase() === category.trim().toLocaleLowerCase();
    const hasCopies = availableCopyCount(book) > 0;
    const matchesAvailability = !availability || (availability === "available" ? hasCopies : !hasCopies);
    return matchesText && matchesCategory && matchesAvailability;
  });
  const filtersActive = Boolean(query || category || availability);
  const hasAvailableBooks = filtered.some((book) => availableCopyCount(book) > 0);

  return <DashboardShell role="student" displayName={profile.display_name} activeSlug="catalog">
    <div className="mb-5 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Collection</p><h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Book catalog</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Search the active catalog and check current copy availability.</p></div>{!error ? <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500"><span>Showing {filtered.length} of {books.length} titles</span>{filtersActive ? <Link href="/student/catalog" className="rounded-lg border border-slate-300 px-3 py-2 font-semibold text-library-navy hover:border-library-blue hover:text-library-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Clear filters</Link> : null}</div> : null}</div>
    {submittedReservation ? <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Reservation request submitted. Its status is Requested until staff review it.</p> : null}
    <form action="/student/catalog" aria-label="Catalog search and filters" className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:gap-4 sm:p-4 lg:grid-cols-2 lg:items-end xl:grid-cols-[minmax(16rem,1.2fr)_minmax(12rem,0.8fr)_minmax(12rem,0.8fr)_auto]">
      <label className="min-w-0 text-sm font-semibold text-slate-700 sm:col-span-2 xl:col-span-1">Title or author<input className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue" type="search" name="q" maxLength={100} defaultValue={query} placeholder="Search by title or author" /></label>
      <label className="min-w-0 text-sm font-semibold text-slate-700">Category<select className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue" name="category" defaultValue={category}><option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <label className="min-w-0 text-sm font-semibold text-slate-700">Availability<select className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue" name="availability" defaultValue={availability}><option value="">All books</option><option value="available">Available copies</option><option value="unavailable">No available copies</option></select></label>
      <button className="min-h-11 rounded-xl bg-library-blue px-6 text-sm font-bold text-white shadow-sm hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue sm:col-span-2 xl:col-span-1">Search</button>
    </form>
    {error ? <section role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"><h2 className="font-semibold">Catalog unavailable</h2><p className="mt-1">{error}</p><Link className="mt-3 inline-block font-semibold underline" href="/student/catalog">Try again</Link></section> : filtered.length === 0 ? <section role="status" className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-center"><h2 className="font-semibold text-slate-900">{books.length === 0 ? "No books are listed yet" : "No books match these filters"}</h2><p className="mt-2 text-sm text-slate-600">{books.length === 0 ? "The library catalog does not have any active titles yet." : "Try another title, author, category, or availability filter."}</p></section> : <>{hasAvailableBooks ? <p className="mb-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-950">Reservation requests assign one available physical copy and require staff review before pickup. These prototype rules are provisional pending library approval.</p> : null}<section aria-label="Catalog results" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((book) => {
      const count = availableCopyCount(book);
      return <article key={book.id} className="group flex min-w-0 min-h-[15rem] flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-library-blue hover:shadow-md sm:p-5">
        <div className="flex gap-3"><div className="relative grid h-24 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-center text-[10px] text-slate-500">{book.cover_url ? <Image src={book.cover_url} alt={`Cover of ${book.title}`} fill unoptimized sizes="64px" className="object-cover" /> : <span className="px-1.5">No cover</span>}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><p className="min-w-0 break-words text-xs font-bold uppercase tracking-[0.12em] text-library-blue">{book.category || "Uncategorized"}</p><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${count > 0 ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>{count > 0 ? "Available" : "Unavailable"}</span></div>
        <h2 className="mt-3 break-words text-base font-bold leading-5 text-slate-950 sm:text-lg sm:leading-6">{book.title}</h2><p className="mt-1 break-words text-sm leading-5 text-slate-600">by {book.author}</p>{book.description ? <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-600">{book.description}</p> : null}</div></div>
        <p className={`mt-3 text-sm font-semibold ${count > 0 ? "text-emerald-800" : "text-slate-500"}`}><strong>{count}</strong> available {count === 1 ? "copy" : "copies"}</p>
        <div className="mt-auto flex flex-col gap-2 pt-4 min-[440px]:flex-row min-[440px]:items-stretch"><Link href={`/student/catalog/${book.id}`} className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 px-3 text-sm font-semibold text-library-navy hover:border-library-blue hover:text-library-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue min-[440px]:flex-1">View details</Link>{count > 0 ? <RequestReservationForm bookId={book.id} showNotice={false} formClassName="min-[440px]:flex-1" className="w-full" /> : <p className="rounded-xl bg-slate-50 p-3 text-sm font-medium leading-5 text-slate-600">No copies are currently available.</p>}</div>
      </article>;
    })}</section></>}
  </DashboardShell>;
}
