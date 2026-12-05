import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { getBorrowingReport } from "@/lib/administrator/data";
import { DashboardShell } from "@/app/ui/dashboard-shell";

export const instant = false;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
function validDate(value: string | undefined) {
  if (!value || !datePattern.test(value)) return "";
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? "" : value;
}

export default async function AdministratorReportsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; from?: string; to?: string }> }) {
  await connection();
  const { profile } = await requireRole(["administrator"]);
  const params = await searchParams;
  const filters = {
    query: (params.q ?? "").slice(0, 120),
    status: ["active", "returned", "overdue"].includes(params.status ?? "") ? params.status! : "all",
    from: validDate(params.from),
    to: validDate(params.to),
  };
  const dateError = Boolean(filters.from && filters.to && filters.from > filters.to);
  const result = dateError ? { data: null, error: "Start date must be on or before end date." } : await getBorrowingReport(filters);
  return <DashboardShell role="administrator" displayName={profile.display_name} activeSlug="reports">
    <section className="rounded-2xl bg-library-navy p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100">Administrator</p><h1 className="mt-2 text-3xl font-bold">System reports</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">Basic borrowing record view with live status and date filters. It omits student email and other unnecessary personal details. Downloadable reports are deferred.</p></section>
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5"><form className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(12rem,1.4fr)_1fr_1fr_1fr_auto] xl:items-end"><label className="text-sm font-semibold">Book or copy search<input name="q" defaultValue={filters.query} maxLength={120} placeholder="Title, author, copy ID" className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-library-blue" /></label><label className="text-sm font-semibold">Status<select name="status" defaultValue={filters.status} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-library-blue"><option value="all">All</option><option value="active">Active</option><option value="returned">Returned</option><option value="overdue">Overdue</option></select></label><label className="text-sm font-semibold">Borrowed from<input type="date" name="from" defaultValue={filters.from} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-library-blue" /></label><label className="text-sm font-semibold">Borrowed through<input type="date" name="to" defaultValue={filters.to} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-library-blue" /></label><button className="min-h-11 rounded-lg bg-library-blue px-4 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Apply filters</button></form></section>
    {result.error ? <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{result.error}</p> : <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="border-b border-slate-200 px-5 py-4"><h2 className="font-semibold">Borrowing records</h2><p className="mt-1 text-xs text-slate-500">Showing up to 500 most recent matching records.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><th className="p-3">Book</th><th className="p-3">Copy</th><th className="p-3">Borrowed</th><th className="p-3">Due</th><th className="p-3">Returned</th><th className="p-3">Status</th></tr></thead><tbody>{result.data?.map((row) => <tr key={row.id} className="border-t border-slate-100"><td className="p-3"><p className="font-semibold">{row.books.book.title}</p><p className="text-xs text-slate-500">{row.books.book.author}</p></td><td className="p-3">{row.books.copy_code}</td><td className="p-3">{new Date(row.borrowed_at).toLocaleDateString()}</td><td className="p-3">{new Date(row.due_at).toLocaleDateString()}</td><td className="p-3">{row.returned_at ? new Date(row.returned_at).toLocaleDateString() : "—"}</td><td className="p-3"><span className={`rounded-full px-2 py-1 text-xs font-semibold ${row.overdue ? "bg-rose-50 text-rose-800" : row.returned_at ? "bg-slate-100 text-slate-700" : "bg-emerald-50 text-emerald-800"}`}>{row.overdue ? "Overdue" : row.returned_at ? "Returned" : "Active"}</span></td></tr>)}</tbody></table>{result.data?.length === 0 ? <p className="p-8 text-center text-sm text-slate-600">No borrowing records match these filters.</p> : null}</div></section>}
  </DashboardShell>;
}
