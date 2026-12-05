import { connection } from "next/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { ReturnForm } from "@/app/ui/borrowing-forms";
import { formatBorrowingDate, getBorrowings, isOverdue } from "@/lib/borrowings/data";
import { requireRole } from "@/lib/auth/authorization";

export const instant = false;

export default async function ReturnTransactionsPage({ searchParams }: { searchParams: Promise<{ returned?: string }> }) {
  await connection();
  const { profile } = await requireRole(["librarian", "administrator"]);
  const { borrowings, error } = await getBorrowings();
  const params = await searchParams;
  const returnedId = /^[0-9a-f-]{36}$/i.test(params.returned ?? "") ? params.returned : "";
  const confirmedReturn = borrowings.some((record) => record.id === returnedId && Boolean(record.returned_at));
  const active = borrowings.filter((record) => !record.returned_at);
  const now = new Date();
  return <DashboardShell role={profile.role} displayName={profile.display_name} activeSlug="return-transactions">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Collection operations</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Return transactions</h1><p className="mt-2 text-sm leading-6 text-slate-600">Record a returned item once. The protected database operation preserves the transaction and restores the copy atomically.</p></div>
    {confirmedReturn ? <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">Return recorded. The history is preserved and the copy is available again.</p> : null}
    {error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : active.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold">No active loans to return</h2><p className="mt-2 text-sm text-slate-600">Active borrowing records will appear here.</p></section> : <section aria-label="Active borrowing returns" className="grid gap-3">{active.map((record) => { const title = record.book_copies?.books?.title ?? "Book record unavailable"; const overdue = isOverdue(record.due_at, record.returned_at, now); return <article key={record.id} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_1fr_auto] md:items-center"><div><h2 className="font-bold text-slate-950">{title}</h2><p className="mt-1 text-sm text-slate-600">{record.book_copies?.books?.author ?? ""} · {record.book_copies?.copy_code ?? "Unavailable"}</p><p className="mt-2 text-sm text-slate-600">Student: {record.users?.display_name || "Student account"}</p></div><dl className="grid gap-1 text-sm"><div><dt className="inline text-slate-500">Borrowed: </dt><dd className="inline">{formatBorrowingDate(record.borrowed_at)}</dd></div><div><dt className="inline text-slate-500">Due: </dt><dd className={overdue ? "inline font-bold text-rose-800" : "inline"}>{formatBorrowingDate(record.due_at)}{overdue ? " · Overdue" : ""}</dd></div></dl><ReturnForm borrowingId={record.id} title={title} /></article>; })}</section>}
  </DashboardShell>;
}
