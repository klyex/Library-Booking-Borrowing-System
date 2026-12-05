import Link from "next/link";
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

function ReportStatus({ overdue, returned }: { overdue: boolean; returned: boolean }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${overdue ? "bg-rose-50 text-rose-800" : returned ? "bg-slate-100 text-slate-700" : "bg-emerald-50 text-emerald-800"}`}>{overdue ? "Overdue" : returned ? "Returned" : "Active"}</span>;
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
  const hasFilters = Boolean(filters.query || filters.from || filters.to || filters.status !== "all");
  const result = dateError ? { data: null, error: "Start date must be on or before end date." } : await getBorrowingReport(filters);
  return <DashboardShell role="administrator" displayName={profile.display_name} activeSlug="reports">
    <header className="mb-6"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold tracking-tight text-library-navy sm:text-3xl">System reports</h1>{hasFilters ? <Link href="/administrator/reports" className="text-sm font-semibold text-library-blue underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Clear filters</Link> : null}</div><p className="mt-1 text-sm text-slate-600">Review borrowing activity by status and date.</p></header>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><form className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(12rem,1.4fr)_1fr_1fr_1fr_auto] xl:items-end"><label className="text-sm font-semibold">Book or copy search<input name="q" defaultValue={filters.query} maxLength={120} placeholder="Title, author, copy ID" className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-library-blue" /></label><label className="text-sm font-semibold">Status<select name="status" defaultValue={filters.status} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-library-blue"><option value="all">All</option><option value="active">Active</option><option value="returned">Returned</option><option value="overdue">Overdue</option></select></label><label className="text-sm font-semibold">Borrowed from<input type="date" name="from" defaultValue={filters.from} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-library-blue" /></label><label className="text-sm font-semibold">Borrowed through<input type="date" name="to" defaultValue={filters.to} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-library-blue" /></label><button className="min-h-11 w-full rounded-lg bg-library-blue px-4 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue sm:w-auto">Apply filters</button></form></section>
    {result.error ? <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{result.error}</p> : <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-200 px-4 py-4 sm:px-5"><h2 className="font-semibold">Borrowing records</h2><p className="mt-1 text-xs text-slate-500">Showing up to 500 recent matching records.</p></div><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[720px] text-left text-sm"><caption className="sr-only">Borrowing report records</caption><thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><th className="p-3">Book</th><th className="p-3">Copy</th><th className="p-3">Borrowed</th><th className="p-3">Due</th><th className="p-3">Returned</th><th className="p-3">Status</th></tr></thead><tbody>{result.data?.map((row) => <tr key={row.id} className="border-t border-slate-100"><td className="p-3"><p className="font-semibold">{row.books.book.title}</p><p className="text-xs text-slate-500">{row.books.book.author}</p></td><td className="p-3">{row.books.copy_code}</td><td className="p-3">{new Date(row.borrowed_at).toLocaleDateString()}</td><td className="p-3">{new Date(row.due_at).toLocaleDateString()}</td><td className="p-3">{row.returned_at ? new Date(row.returned_at).toLocaleDateString() : "—"}</td><td className="p-3"><ReportStatus overdue={row.overdue} returned={Boolean(row.returned_at)} /></td></tr>)}</tbody></table></div><div className="grid gap-3 p-4 md:hidden">{result.data?.map((row) => <article key={row.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-slate-950">{row.books.book.title}</h3><p className="mt-1 text-sm text-slate-600">{row.books.book.author || "Author unavailable"}</p></div><ReportStatus overdue={row.overdue} returned={Boolean(row.returned_at)} /></div><dl className="mt-4 grid gap-2 text-sm"><div className="flex justify-between gap-3"><dt className="text-slate-500">Copy</dt><dd className="font-medium">{row.books.copy_code}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Borrowed</dt><dd>{new Date(row.borrowed_at).toLocaleDateString()}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Due</dt><dd>{new Date(row.due_at).toLocaleDateString()}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Returned</dt><dd>{row.returned_at ? new Date(row.returned_at).toLocaleDateString() : "Not returned"}</dd></div></dl></article>)}</div>{result.data?.length === 0 ? <p className="p-8 text-center text-sm text-slate-600">No borrowing records match these filters.</p> : null}</section>}
  </DashboardShell>;
}
