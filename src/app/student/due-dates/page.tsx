import { connection } from "next/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { formatBorrowingDate, getBorrowings, isOverdue } from "@/lib/borrowings/data";
import { requireRole } from "@/lib/auth/authorization";

export const instant = false;

export default async function StudentDueDatesPage() {
  await connection();
  const { profile } = await requireRole(["student"]);
  const { borrowings, error } = await getBorrowings();
  const active = borrowings.filter((record) => !record.returned_at).sort((a, b) => a.due_at.localeCompare(b.due_at));
  return <DashboardShell role="student" displayName={profile.display_name} activeSlug="due-dates">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Your activity</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Due dates</h1><p className="mt-2 text-sm leading-6 text-slate-600">Active loans sorted by their recorded return deadline (UTC).</p></div>
    {error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : active.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold">No active due dates</h2><p className="mt-2 text-sm text-slate-600">Your active loans and deadlines will appear here.</p></section> : <section aria-label="Your active due dates" className="grid gap-3">{active.map((record) => { const overdue = isOverdue(record.due_at, record.returned_at); return <article key={record.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5"><div><h2 className="font-bold text-slate-950">{record.book_copies?.books?.title ?? "Book record unavailable"}</h2><p className="mt-1 text-sm text-slate-600">{record.book_copies?.books?.author ?? ""} · {record.book_copies?.copy_code ?? "Unavailable"}</p><p className="mt-2 text-sm">Due {formatBorrowingDate(record.due_at)}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${overdue ? "bg-rose-100 text-rose-900" : "bg-emerald-100 text-emerald-900"}`}>{overdue ? "Overdue" : "Upcoming"}</span></article>; })}</section>}
  </DashboardShell>;
}
