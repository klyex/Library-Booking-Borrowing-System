import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { PolicyActions, PolicyForm } from "@/app/ui/administrator-forms";

export const instant = false;

export default async function AdministratorPoliciesPage() {
  await connection();
  const { profile } = await requireRole(["administrator"]);
  const supabase = await createClient();
  const { data: policies, error } = await supabase.from("library_policies")
    .select("id, title, content, version, status, classification, created_at, approved_at")
    .order("title").order("version", { ascending: false }).limit(300);
  return <DashboardShell role="administrator" displayName={profile.display_name} activeSlug="policies">
    <header className="mb-6"><h1 className="text-2xl font-bold tracking-tight text-library-navy sm:text-3xl">Library policies</h1><p className="mt-1 text-sm text-slate-600">Manage policy versions and approval status.</p></header>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]"><PolicyForm /><aside className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><h2 className="font-bold">Before approval</h2><p className="mt-1">New content is provisional. Only library-reviewed text may be marked official; approved versions cannot be edited.</p></aside></div>
    <section className="mt-8 space-y-4" aria-labelledby="policy-list"><h2 id="policy-list" className="text-xl font-bold">Policy versions</h2>{error ? <p role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-900">Policy records could not be loaded.</p> : policies?.length ? policies.map((policy) => <article key={policy.id} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-lg font-semibold">{policy.title} <span className="text-sm font-normal text-slate-500">v{policy.version}</span></h3><div className="mt-2 flex flex-wrap gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700">{policy.status}</span><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${policy.classification === "official" ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>{policy.classification}</span></div></div><p className="text-xs text-slate-500">Created {new Date(policy.created_at).toLocaleDateString()}{policy.approved_at ? ` · Approved ${new Date(policy.approved_at).toLocaleDateString()}` : ""}</p></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{policy.content}</p><div className="mt-4">{policy.status === "draft" ? <PolicyForm policy={{ id: policy.id, title: policy.title, content: policy.content }} /> : null}<PolicyActions id={policy.id} status={policy.status} classification={policy.classification} /></div></article>) : <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">No policy versions yet. Create a draft only when there is approved source text to manage.</p>}</section>
  </DashboardShell>;
}
