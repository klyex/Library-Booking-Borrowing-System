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
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Your activity</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Active borrowings</h1><p className="mt-2 text-sm leading-6 text-slate-600">Books recorded to your account and their return deadlines.</p></div>
    {error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : active.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold">No active books</h2><p className="mt-2 text-sm text-slate-600">Books borrowed after an approved reservation will appear here.</p><Link href="/student/reservations" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white">My reservations</Link></section> : <section aria-label="Your active borrowings" className="grid gap-3">{active.map((record) => { const overdue = isOverdue(record.due_at, record.returned_at); return <article key={record.id} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center"><div><h2 className="text-lg font-bold text-slate-950">{record.book_copies?.books?.title ?? "Book record unavailable"}</h2><p className="mt-1 text-sm text-slate-600">{record.book_copies?.books?.author ?? ""} · {record.book_copies?.copy_code ?? "Unavailable"}</p><dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><div><dt className="text-slate-500">Borrowed</dt><dd>{formatBorrowingDate(record.borrowed_at)}</dd></div><div><dt className="text-slate-500">Return deadline</dt><dd className={overdue ? "font-bold text-rose-800" : "font-medium"}>{formatBorrowingDate(record.due_at)}</dd></div></dl></div><span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${overdue ? "bg-rose-100 text-rose-900" : "bg-emerald-100 text-emerald-900"}`}>{overdue ? "Overdue" : "Active"}</span></article>; })}</section>}
  </DashboardShell>;
}
