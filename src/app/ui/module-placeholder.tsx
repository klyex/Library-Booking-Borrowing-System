import Link from "next/link";
import type { AppRole } from "@/lib/auth/authorization";
import type { DashboardModule } from "@/app/ui/dashboard-navigation";
import { DashboardShell } from "@/app/ui/dashboard-shell";

export function ModulePlaceholder({ role, displayName, item }: { role: AppRole; displayName: string | null; item: DashboardModule }) {
  return <DashboardShell role={role} displayName={displayName} activeSlug={item.slug}>
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Planned workspace</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{item.label}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{item.description}</p>
      <div role="status" className="mt-7 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5"><p className="font-semibold text-slate-800">This module is not available yet</p><p className="mt-1 text-sm text-slate-600">No operational data is being shown here. The feature will be implemented in a later approved project phase.</p></div>
      <Link href={`/${role}`} className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-library-blue px-4 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Back to dashboard</Link>
    </section>
  </DashboardShell>;
}
