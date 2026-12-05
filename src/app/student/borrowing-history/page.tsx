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
    <div className="mb-5 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Your activity</p><h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Borrowing history</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Completed borrowing and return records remain in your history.</p></div>{!error ? <p className="shrink-0 text-xs font-medium text-slate-500">{returned.length} {returned.length === 1 ? "returned book" : "returned books"}</p> : null}</div>
    {error ? <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">{error}</p> : returned.length === 0 ? <section role="status" className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-center"><h2 className="font-semibold">No completed borrowing records</h2><p className="mt-2 text-sm text-slate-600">Returned books will appear here.</p></section> : <section aria-label="Your completed borrowing history" className="grid gap-3 lg:grid-cols-2">{returned.map((record) => <article key={record.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="break-words text-lg font-bold leading-6 text-slate-950">{record.book_copies?.books?.title ?? "Book record unavailable"}</h2><p className="mt-1 break-words text-sm text-slate-600">{record.book_copies?.books?.author ?? ""} · {record.book_copies?.copy_code ?? "Unavailable"}</p></div><span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">Returned</span></div><dl className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Borrowed</dt><dd className="mt-1 break-words font-medium text-slate-800">{formatBorrowingDate(record.borrowed_at)}</dd></div><div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Return deadline</dt><dd className="mt-1 break-words font-medium text-slate-800">{formatBorrowingDate(record.due_at)}</dd></div><div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-1"><dt className="text-xs text-slate-500">Returned</dt><dd className="mt-1 break-words font-medium text-slate-800">{formatBorrowingDate(record.returned_at)}</dd></div></dl></article>)}</section>}
  </DashboardShell>;
}
