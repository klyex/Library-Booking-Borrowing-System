import Link from "next/link";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { getCatalogBooks } from "@/lib/catalog/data";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { AddCopyForm, CopyCodeForm, CopyStatusForm, DeleteCopyForm } from "@/app/ui/catalog-forms";

const statusLabels: Record<string, string> = { available: "Available", reserved: "Reserved", on_loan: "On loan", unavailable: "Unavailable" };

export const instant = false;

export default async function LibrarianCopiesPage() {
  await connection();
  const { profile } = await requireRole(["librarian", "administrator"]);
  const { books, error } = await getCatalogBooks(true);
  const activeBooks = books.filter((book) => book.is_active);
  const copies = books.flatMap((book) => book.book_copies.map((copy) => ({ ...copy, bookTitle: book.title, author: book.author, active: book.is_active })));
  return <DashboardShell role={profile.role} displayName={profile.display_name} activeSlug="physical-copies">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Collection management</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Physical book copies</h1><p className="mt-2 text-sm leading-6 text-slate-600">Each copy has a unique accession or copy identifier. Transaction-linked history is preserved.</p></div>
    {error ? <div role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{error}</div> : null}
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="mb-5 text-lg font-bold text-slate-950">Add a physical copy</h2><AddCopyForm books={activeBooks} /></section>
    {!error && copies.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold text-slate-900">No physical copies yet</h2><p className="mt-2 text-sm text-slate-600">Add a copy under an active book record.</p><Link href="/librarian/inventory" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-library-blue px-4 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Open inventory</Link></section> : <section aria-label="Physical copy records" className="grid gap-3">{copies.map((copy) => <article key={copy.id} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:grid-cols-[minmax(12rem,0.8fr)_minmax(16rem,1fr)_minmax(18rem,1fr)_auto] xl:items-center"><div><p className="font-semibold text-slate-950">{copy.bookTitle}</p><p className="mt-1 text-xs text-slate-500">{copy.author}{copy.active ? "" : " · Archived book"}</p><span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{statusLabels[copy.status] ?? copy.status}</span></div><CopyCodeForm id={copy.id} code={copy.copy_code} /><CopyStatusForm id={copy.id} status={copy.status} /><DeleteCopyForm id={copy.id} code={copy.copy_code} /></article>)}</section>}
    <p className="mt-6 text-xs leading-5 text-slate-500">Status changes here are limited to available/unavailable copies. Reserved and loaned copies are controlled by their transaction workflows.</p>
  </DashboardShell>;
}
