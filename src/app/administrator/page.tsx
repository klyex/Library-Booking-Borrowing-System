import Link from "next/link";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { getAdministratorSummary } from "@/lib/administrator/data";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { StudentIcon } from "@/app/ui/student-dashboard-shell";

export const instant = false;

const statGroups = [
  { label: "Inventory", cards: [["Book titles", "books"], ["Physical copies", "copies"], ["Available copies", "availableCopies"]] },
  { label: "User accounts", cards: [["Students", "students"], ["Librarians", "librarians"], ["Administrators", "administrators"]] },
  { label: "Reservations", cards: [["Pending reservations", "pendingReservations"], ["Approved reservations", "approvedReservations"]] },
  { label: "Circulation", cards: [["Active borrowings", "activeBorrowings"], ["Returned books", "returnedBorrowings"], ["Overdue borrowings", "overdueBorrowings"]] },
] as const;

const quickLinks = [
  { href: "/administrator/users", label: "Manage users", icon: "users", description: "Search accounts, update roles, and manage access status." },
  { href: "/administrator/policies", label: "Manage policies", icon: "policies", description: "Keep drafts, approved prototype versions, and library approval status clear." },
  { href: "/administrator/reports", label: "Basic reports", icon: "reports", description: "Review borrowing records with date and status filters." },
] as const;

export default async function AdministratorDashboard() {
  await connection();
  const { profile } = await requireRole(["administrator"]);
  const { data, error } = await getAdministratorSummary();
  return <DashboardShell role="administrator" displayName={profile.display_name}>
    <section className="relative overflow-hidden rounded-3xl bg-library-navy px-5 py-6 text-white shadow-sm sm:px-8 sm:py-7"><div aria-hidden="true" className="absolute -right-10 -top-16 hidden size-52 rounded-full border-[18px] border-library-gold/15 sm:block" /><div className="relative max-w-3xl"><p className="text-sm font-semibold text-blue-100">Your administrator workspace</p><h1 className="mt-1 break-words text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Library system summary</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Review live totals from the current database. These numbers reflect stored records, not pilot outcomes.</p><div className="mt-4 inline-flex items-center gap-2 rounded-full border border-library-gold/30 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50"><span aria-hidden="true" className="size-2 rounded-full bg-library-gold" />Signed in securely</div></div></section>
    <section className="mt-7" aria-labelledby="summary-heading"><h2 id="summary-heading" className="sr-only">Current database totals</h2>{error ? <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{statGroups.map((group) => <section key={group.label} aria-labelledby={`stats-${group.label.toLowerCase().replaceAll(" ", "-")}`} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h3 id={`stats-${group.label.toLowerCase().replaceAll(" ", "-")}`} className="text-xs font-bold uppercase tracking-[0.14em] text-library-blue">{group.label}</h3><div className="mt-3 grid grid-cols-1 min-[375px]:grid-cols-2 gap-3">{group.cards.map(([label, key]) => <article key={key} className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-medium leading-5 text-slate-600">{label}</p><p className="mt-1 text-2xl font-bold tabular-nums text-library-navy">{data?.[key] ?? 0}</p></article>)}</div></section>)}</div>}</section>
    <section className="mt-7" aria-labelledby="quick-access-heading"><div className="mb-3"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Workspace</p><h2 id="quick-access-heading" className="mt-1 text-lg font-bold tracking-tight text-library-navy sm:text-xl">Quick access</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{quickLinks.map((item) => <Link key={item.href} href={item.href} className="group flex min-h-28 items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-library-blue hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-library-blue group-hover:bg-library-blue group-hover:text-white"><StudentIcon slug={item.icon} /></span><span><span className="block text-sm font-bold text-slate-950 group-hover:text-library-blue sm:text-base">{item.label}</span><span className="mt-1 block text-xs leading-5 text-slate-600 sm:text-sm">{item.description}</span></span></Link>)}</div></section>
  </DashboardShell>;
}
