import Link from "next/link";
import { connection } from "next/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { formatBorrowingDate, getBorrowings, isOverdue } from "@/lib/borrowings/data";
import { requireRole } from "@/lib/auth/authorization";

export const instant = false;

export default async function ActiveBorrowingsPage() {
  await connection();
  const { profile } = await requireRole(["student"]);
  const { borrowings, error } = await getBorrowings();
  const active = borrowings.filter((record) => !record.returned_at);
  return <DashboardShell role="student" displayName={profile.display_name} activeSlug="active-borrowings">
    <div className="mb-5 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Your activity</p><h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Active borrowings</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Books recorded to your account and their return deadlines.</p></div>{!error ? <p className="shrink-0 text-xs font-medium text-slate-500">{active.length} {active.length === 1 ? "active book" : "active books"}</p> : null}</div>
    {error ? <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">{error}</p> : active.length === 0 ? <section role="status" className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-center"><h2 className="font-semibold">No active books</h2><p className="mt-2 text-sm text-slate-600">Books borrowed after an approved reservation will appear here.</p><Link href="/student/reservations" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-library-blue px-5 text-sm font-bold text-white shadow-sm hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">My reservations</Link></section> : <section aria-label="Your active borrowings" className="grid gap-3 lg:grid-cols-2">{active.map((record) => { const overdue = isOverdue(record.due_at, record.returned_at); return <article key={record.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="break-words text-lg font-bold leading-6 text-slate-950">{record.book_copies?.books?.title ?? "Book record unavailable"}</h2><p className="mt-1 break-words text-sm text-slate-600">{record.book_copies?.books?.author ?? ""} · {record.book_copies?.copy_code ?? "Unavailable"}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${overdue ? "bg-rose-100 text-rose-900" : "bg-emerald-100 text-emerald-900"}`}>{overdue ? "Overdue" : "Active"}</span></div><dl className="mt-4 grid grid-cols-2 gap-2 text-sm"><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Borrowed</dt><dd className="mt-1 break-words font-medium text-slate-800">{formatBorrowingDate(record.borrowed_at)}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Return deadline</dt><dd className={`mt-1 break-words font-medium ${overdue ? "text-rose-800" : "text-slate-800"}`}>{formatBorrowingDate(record.due_at)}</dd></div></dl></article>; })}</section>}
  </DashboardShell>;
}
