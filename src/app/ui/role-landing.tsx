import Link from "next/link";
import type { AppRole } from "@/lib/auth/authorization";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { modulesForRole, roleLabel } from "@/app/ui/dashboard-navigation";

export function RoleLanding({ role, displayName }: { role: AppRole; displayName: string | null }) {
  const modules = modulesForRole(role);
  return <DashboardShell role={role} displayName={displayName}>
    <section className="relative overflow-hidden rounded-2xl bg-[#123b3a] px-6 py-8 text-white shadow-sm sm:px-9 sm:py-10">
      <div aria-hidden="true" className="absolute -right-12 -top-24 size-64 rounded-full border-[28px] border-white/5" />
      <div className="relative max-w-2xl"><p className="text-sm font-medium text-teal-100">Your library workspace</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Welcome{displayName ? `, ${displayName}` : ""}</h1><p className="mt-4 max-w-xl text-sm leading-6 text-teal-50/90">Your {roleLabel[role].toLowerCase()} account is connected. This prototype dashboard is being prepared in stages; upcoming tools will appear here as they are approved and completed.</p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium"><span aria-hidden="true" className="size-2 rounded-full bg-[#9ed6b5]" />Signed in securely as {roleLabel[role]}</div>
      </div>
    </section>
    <section className="mt-9" aria-labelledby="quick-access-heading"><div className="mb-4 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">Workspace</p><h2 id="quick-access-heading" className="mt-1 text-xl font-bold tracking-tight text-slate-950">Quick access</h2></div><p className="text-xs text-slate-500">No activity counts are shown until real module data exists.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{modules.map((item, index) => <Link key={item.slug} href={item.href} className="group flex min-h-40 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-teal-300 hover:bg-[#fbfdfc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
        <div className="flex items-start justify-between gap-3"><span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-[#edf4f1] text-sm font-bold text-teal-900">{String(index + 1).padStart(2, "0")}</span><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.available ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{item.available ? "Available" : "Later phase"}</span></div>
        <span className="mt-4 text-base font-semibold text-slate-900 group-hover:text-teal-900">{item.label}</span><span className="mt-1 text-sm leading-5 text-slate-600">{item.description}</span>
      </Link>)}</div>
    </section>
    <section className="mt-8 grid gap-4 md:grid-cols-2"><div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm font-semibold text-slate-900">Prototype status</p><p className="mt-2 text-sm leading-6 text-slate-600">Only the account and role access needed for this page are connected to live data. Catalog, reservation, loan, report, and assistant content will be added in their approved phases.</p></div><div className="rounded-xl border border-[#d8e9e3] bg-[#eef6f2] p-5"><p className="text-sm font-semibold text-teal-950">Need help?</p><p className="mt-2 text-sm leading-6 text-teal-900">Contact library staff for current guidance. This interface does not publish unapproved library rules.</p></div></section>
  </DashboardShell>;
}
