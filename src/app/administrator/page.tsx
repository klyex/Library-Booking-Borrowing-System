import Link from "next/link";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { getAdministratorSummary } from "@/lib/administrator/data";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { StudentIcon } from "@/app/ui/student-dashboard-shell";

export const instant = false;

const primaryCards = [
  ["Book titles", "books", "catalog"],
  ["Available copies", "availableCopies", "physical-copies"],
  ["Registered accounts", "registeredAccounts", "users"],
  ["Active borrowings", "activeBorrowings", "borrowing-transactions"],
] as const;

const secondaryGroups = [
  { label: "Inventory", cards: [["Physical copies", "copies"]] },
  { label: "User accounts", cards: [["Students", "students"], ["Librarians", "librarians"], ["Administrators", "administrators"]] },
  { label: "Reservations", cards: [["Pending reservations", "pendingReservations"], ["Approved reservations", "approvedReservations"]] },
  { label: "Circulation", cards: [["Returned books", "returnedBorrowings"], ["Overdue borrowings", "overdueBorrowings"]] },
] as const;

const quickLinks = [
  { href: "/administrator/users", label: "Manage users", icon: "users", description: "Roles and access status" },
  { href: "/administrator/policies", label: "Manage policies", icon: "policies", description: "Policy versions and approval" },
  { href: "/administrator/reports", label: "System reports", icon: "reports", description: "Borrowing records and filters" },
] as const;

export default async function AdministratorDashboard() {
  await connection();
  const { profile } = await requireRole(["administrator"]);
  const { data, error } = await getAdministratorSummary();
  const registeredAccounts = (data?.students ?? 0) + (data?.librarians ?? 0) + (data?.administrators ?? 0);
  const totals = data ? { ...data, registeredAccounts } : null;
  return <DashboardShell role="administrator" displayName={profile.display_name}>
    <header className="mb-6"><h1 className="text-2xl font-bold tracking-tight text-library-navy sm:text-3xl">Administrator dashboard</h1><p className="mt-1 text-sm text-slate-600">Live counts from the library records.</p></header>
    {error ? <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : <>
      <section aria-labelledby="primary-metrics-heading"><h2 id="primary-metrics-heading" className="sr-only">Primary metrics</h2><div className="grid grid-cols-1 gap-3 min-[375px]:grid-cols-2 xl:grid-cols-4">{primaryCards.map(([label, key, icon]) => <article key={key} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-library-blue"><StudentIcon slug={icon} /></span><span><span className="block text-xs font-medium leading-5 text-slate-600">{label}</span><span className="mt-1 block text-2xl font-bold tabular-nums text-library-navy">{totals?.[key] ?? 0}</span></span></article>)}</div></section>
      <section className="mt-6" aria-labelledby="quick-access-heading"><div className="mb-3 flex items-end justify-between gap-3"><h2 id="quick-access-heading" className="text-lg font-bold tracking-tight text-library-navy sm:text-xl">Quick access</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{quickLinks.map((item) => <Link key={item.href} href={item.href} className="group flex min-h-20 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-library-blue hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-library-blue group-hover:bg-library-blue group-hover:text-white"><StudentIcon slug={item.icon} /></span><span><span className="block text-sm font-bold text-slate-950 group-hover:text-library-blue">{item.label}</span><span className="mt-0.5 block text-xs text-slate-600">{item.description}</span></span></Link>)}</div></section>
      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Additional statistics">{secondaryGroups.map((group) => <section key={group.label} className="rounded-xl border border-slate-200 bg-white p-4"><h2 className="text-xs font-bold uppercase tracking-[0.14em] text-library-blue">{group.label}</h2><dl className="mt-3 grid gap-2">{group.cards.map(([label, key]) => <div key={key} className="flex items-baseline justify-between gap-3 text-sm"><dt className="text-slate-600">{label}</dt><dd className="font-bold tabular-nums text-library-navy">{totals?.[key] ?? 0}</dd></div>)}</dl></section>)}</section>
    </>}
  </DashboardShell>;
}
