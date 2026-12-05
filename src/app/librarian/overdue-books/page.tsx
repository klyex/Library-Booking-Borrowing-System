import { connection } from "next/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { formatBorrowingDate, getBorrowings, isOverdue } from "@/lib/borrowings/data";
import { requireRole } from "@/lib/auth/authorization";

export const instant = false;

export default async function OverdueBooksPage() {
  await connection();
  const { profile } = await requireRole(["librarian", "administrator"]);
  const { borrowings, error } = await getBorrowings();
  const overdue = borrowings.filter((record) => isOverdue(record.due_at, record.returned_at));
  return <DashboardShell role={profile.role} displayName={profile.display_name} activeSlug="overdue-books">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Collection operations</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Overdue books</h1><p className="mt-2 text-sm leading-6 text-slate-600">An active loan is listed when its recorded deadline has passed. No penalty is calculated.</p></div>
    {error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : overdue.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold">No overdue active loans</h2><p className="mt-2 text-sm text-slate-600">Overdue status is calculated from the current UTC time and recorded deadlines.</p></section> : <section aria-label="Overdue active loans" className="grid gap-3">{overdue.map((record) => <article key={record.id} className="grid gap-2 rounded-2xl border border-rose-200 bg-white p-5 shadow-sm sm:grid-cols-2"><div><h2 className="font-bold text-slate-950">{record.book_copies?.books?.title ?? "Book record unavailable"}</h2><p className="text-sm text-slate-600">{record.book_copies?.books?.author ?? ""} · {record.book_copies?.copy_code ?? "Unavailable"}</p><p className="mt-2 text-sm">Student: {record.users?.display_name || "Student account"}</p></div><div className="text-sm"><p><span className="text-slate-500">Borrowed: </span>{formatBorrowingDate(record.borrowed_at)}</p><p className="mt-1 font-bold text-rose-800"><span className="font-normal text-slate-500">Due: </span>{formatBorrowingDate(record.due_at)}</p></div></article>)}</section>}
  </DashboardShell>;
}
