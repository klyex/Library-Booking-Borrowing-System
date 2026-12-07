import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { availableCopyCount, getCatalogBooks } from "@/lib/catalog/data";
import { mergeCategories } from "@/lib/catalog/categories";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { BookArchiveForm, BookForm, DeleteEmptyBookForm } from "@/app/ui/catalog-forms";

export const instant = false;

export default async function LibrarianInventoryPage() {
  await connection();
  const { profile } = await requireRole(["librarian", "administrator"]);
  const { books, error } = await getCatalogBooks(true);
  const categories = mergeCategories(books.map((book) => book.category));
  return <DashboardShell role={profile.role} displayName={profile.display_name} activeSlug="inventory">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Collection management</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Book inventory</h1><p className="mt-2 text-sm leading-6 text-slate-600">Manage catalog records and archive items while keeping linked history.</p></div><Link href="/librarian/physical-copies" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Manage physical copies</Link></div>
    {error ? <div role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{error}</div> : null}
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="text-lg font-bold text-slate-950">Add a book</h2><p className="mb-5 mt-1 text-sm text-slate-600">Use synthetic book records during development and demonstration.</p><BookForm categories={categories} /></section>
    {!error && books.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold text-slate-900">No inventory records yet</h2><p className="mt-2 text-sm text-slate-600">Add a synthetic book to begin.</p></section> : <section aria-label="Book inventory records" className="grid gap-4">{books.map((book) => {
      const available = availableCopyCount(book);
      return <article key={book.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div className="flex min-w-0 gap-4"><div className="relative grid h-28 w-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-center text-[11px] text-slate-500">{book.cover_url ? <Image src={book.cover_url} alt={`Cover of ${book.title}`} fill unoptimized sizes="80px" className="object-cover" /> : <span className="px-2">No cover</span>}</div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="break-words text-xl font-bold text-slate-950">{book.title}</h2><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${book.is_active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{book.is_active ? "Active" : "Archived"}</span></div><p className="mt-1 break-words text-sm text-slate-600">{book.author} · {book.category || "Uncategorized"}</p>{book.description ? <p className="mt-2 max-w-2xl text-sm leading-5 text-slate-600">{book.description}</p> : null}</div></div><p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700"><strong>{available}</strong> available / {book.book_copies.length} total</p></div>
        <details className="mt-5 border-t border-slate-100 pt-4"><summary className="cursor-pointer text-sm font-semibold text-library-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Edit catalog record</summary><div className="mt-4"><BookForm book={book} categories={categories} /></div></details>
        <div className="mt-5 flex flex-wrap items-start gap-3 border-t border-slate-100 pt-4">{book.is_active ? <BookArchiveForm id={book.id} title={book.title} /> : <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">Archived records stay stored to protect linked history.</p>}{book.book_copies.length === 0 ? <DeleteEmptyBookForm id={book.id} title={book.title} /> : null}<Link href="/librarian/physical-copies" className="inline-flex min-h-10 items-center px-2 text-xs font-semibold text-library-blue underline underline-offset-4">View copies</Link></div>
      </article>;
    })}</section>}
    <p className="mt-6 text-xs leading-5 text-slate-500">Active and archived counts come from Supabase. Physical copies with reservations or borrowing history cannot be deleted; the database protects those records.</p>
  </DashboardShell>;
}
