import Link from "next/link";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { getAdministratorSummary } from "@/lib/administrator/data";
import { DashboardShell } from "@/app/ui/dashboard-shell";

export const instant = false;

const cards = [
  ["Book titles", "books"], ["Physical copies", "copies"], ["Available copies", "availableCopies"],
  ["Students", "students"], ["Librarians", "librarians"], ["Administrators", "administrators"],
  ["Pending reservations", "pendingReservations"], ["Approved reservations", "approvedReservations"],
  ["Active borrowings", "activeBorrowings"], ["Returned books", "returnedBorrowings"], ["Overdue borrowings", "overdueBorrowings"],
] as const;

export default async function AdministratorDashboard() {
  await connection();
  const { profile } = await requireRole(["administrator"]);
  const { data, error } = await getAdministratorSummary();
  return <DashboardShell role="administrator" displayName={profile.display_name}>
    <section className="rounded-2xl bg-[#123b3a] p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-100">Administrator overview</p><h1 className="mt-2 text-3xl font-bold">Library system summary</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50/90">Live totals from the current database. These numbers reflect stored records, not pilot outcomes.</p></section>
    <section className="mt-7" aria-labelledby="summary-heading"><h2 id="summary-heading" className="sr-only">Current database totals</h2>{error ? <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{cards.map(([label, key]) => <article key={key} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm font-medium text-slate-600">{label}</p><p className="mt-2 text-3xl font-bold tabular-nums text-slate-950">{data?.[key] ?? 0}</p></article>)}</div>}</section>
    <section className="mt-7 grid gap-4 sm:grid-cols-2"><Link href="/administrator/users" className="rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-400 focus-visible:outline-2 focus-visible:outline-teal-700"><h2 className="font-semibold">Manage users</h2><p className="mt-1 text-sm text-slate-600">Search accounts, update roles, and manage access status.</p></Link><Link href="/administrator/policies" className="rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-400 focus-visible:outline-2 focus-visible:outline-teal-700"><h2 className="font-semibold">Manage policies</h2><p className="mt-1 text-sm text-slate-600">Keep drafts, approved prototype versions, and library approval status clear.</p></Link><Link href="/administrator/reports" className="rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-400 focus-visible:outline-2 focus-visible:outline-teal-700"><h2 className="font-semibold">Basic reports</h2><p className="mt-1 text-sm text-slate-600">Review borrowing records with date and status filters.</p></Link></section>
  </DashboardShell>;
}
