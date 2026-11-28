import { connection } from "next/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { formatBorrowingDate, getBorrowings } from "@/lib/borrowings/data";
import { requireRole } from "@/lib/auth/authorization";

export const instant = false;

export default async function BorrowingHistoryPage() {
  await connection();
  const { profile } = await requireRole(["student"]);
  const { borrowings, error } = await getBorrowings();
  const returned = borrowings.filter((record) => record.returned_at);
  return <DashboardShell role="student" displayName={profile.display_name} activeSlug="borrowing-history">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Your activity</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Borrowing history</h1><p className="mt-2 text-sm leading-6 text-slate-600">Completed borrowing and return records remain in your history.</p></div>
    {error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : returned.length === 0 ? <section role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold">No completed borrowing records</h2><p className="mt-2 text-sm text-slate-600">Returned books will appear here.</p></section> : <section aria-label="Your completed borrowing history" className="grid gap-3">{returned.map((record) => <article key={record.id} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center"><div><h2 className="font-bold text-slate-950">{record.book_copies?.books?.title ?? "Book record unavailable"}</h2><p className="mt-1 text-sm text-slate-600">{record.book_copies?.books?.author ?? ""} · {record.book_copies?.copy_code ?? "Unavailable"}</p><dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3"><div><dt className="text-slate-500">Borrowed</dt><dd>{formatBorrowingDate(record.borrowed_at)}</dd></div><div><dt className="text-slate-500">Return deadline</dt><dd>{formatBorrowingDate(record.due_at)}</dd></div><div><dt className="text-slate-500">Returned</dt><dd>{formatBorrowingDate(record.returned_at)}</dd></div></dl></div><span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">Returned</span></article>)}</section>}
  </DashboardShell>;
}
