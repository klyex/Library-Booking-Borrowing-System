import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { getAdministratorUsers } from "@/lib/administrator/data";
import { StaffCreateForm } from "@/app/ui/staff-create-form";
import { StaffInviteForm } from "@/app/ui/staff-invite-form";
import { UserRoleForm, UserStatusForm } from "@/app/ui/administrator-forms";
import { DashboardShell } from "@/app/ui/dashboard-shell";

export const instant = false;

type Account = {
  id: string;
  role: string;
  display_name: string | null;
  account_status: string;
  created_at: string;
  email: string;
};

function AccountIdentity({ account }: { account: Account }) {
  return <div><p className="font-semibold text-slate-950">{account.display_name || "No display name"}</p><p className="mt-1 break-all text-xs text-slate-600">{account.email || "Email unavailable"}</p></div>;
}

function AccountStatus({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${status === "active" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>{status}</span>;
}

export default async function StaffAccountsPage({ searchParams }: { searchParams: Promise<{ q?: string; role?: string; status?: string }> }) {
  await connection();
  const { user, profile } = await requireRole(["administrator"]);
  const params = await searchParams;
  const q = (params.q ?? "").slice(0, 120);
  const role = params.role ?? "all";
  const status = params.status ?? "all";
  const result = await getAdministratorUsers(q, role, status);
  const accounts = (result.data ?? []) as Account[];
  const emailInvitationsEnabled = process.env.STAFF_INVITATIONS_ENABLED === "yes";
  return <DashboardShell role="administrator" displayName={profile.display_name} activeSlug="users">
    <section className="mb-6 rounded-2xl bg-library-navy p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100">Administrator</p><h1 className="mt-2 text-3xl font-bold tracking-tight">User and role management</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">Manage account access while keeping reservations and borrowing history intact.</p></section>
    <div className="grid items-start gap-5 xl:grid-cols-2"><StaffCreateForm />{emailInvitationsEnabled ? <StaffInviteForm /> : <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">Email invitations are unavailable until an approved SMTP service is configured. Use the administrator-managed librarian account form.</p>}</div>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby="accounts-heading"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 id="accounts-heading" className="text-xl font-bold">Registered accounts</h2><p className="mt-1 text-sm text-slate-600">Search by display name or email, then manage role and access status.</p></div><form className="grid w-full gap-3 sm:grid-cols-[minmax(12rem,1fr)_auto_auto_auto] sm:items-end"><label className="text-sm font-medium">Search<input name="q" defaultValue={q} maxLength={120} placeholder="Name or email" className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3" /></label><label className="text-sm font-medium">Role<select name="role" defaultValue={role} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"><option value="all">All roles</option><option value="student">Student</option><option value="librarian">Librarian</option><option value="administrator">Administrator</option></select></label><label className="text-sm font-medium">Status<select name="status" defaultValue={status} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"><option value="all">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option></select></label><button className="min-h-11 w-full rounded-lg bg-library-blue px-4 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue sm:w-auto">Filter</button></form></div>
      {result.error ? <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-900">{result.error}</p> : <>{result.emailLookupAvailable === false ? <p className="mt-3 text-xs text-amber-800">Email lookup is unavailable; accounts remain searchable by display name.</p> : null}
        <div className="mt-4 hidden overflow-x-auto md:block"><table className="w-full min-w-[850px] border-collapse text-left text-sm"><caption className="sr-only">Registered accounts and access controls</caption><thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><th className="p-3">Account</th><th className="p-3">Registered</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Access controls</th></tr></thead><tbody>{accounts.map((account) => <tr key={account.id} className="border-b border-slate-100 align-top"><td className="p-3"><AccountIdentity account={account} /></td><td className="p-3">{new Date(account.created_at).toLocaleDateString()}</td><td className="p-3"><UserRoleForm id={account.id} role={account.role} isSelf={account.id === user.id} idSuffix="desktop" /></td><td className="p-3"><AccountStatus status={account.account_status} /></td><td className="p-3"><UserStatusForm id={account.id} status={account.account_status} isSelf={account.id === user.id} /></td></tr>)}</tbody></table></div>
        <div className="mt-4 grid gap-3 md:hidden">{accounts.map((account) => <article key={account.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><AccountIdentity account={account} /><AccountStatus status={account.account_status} /></div><dl className="mt-3 grid gap-2 text-sm"><div className="flex justify-between gap-3"><dt className="text-slate-500">Registered</dt><dd>{new Date(account.created_at).toLocaleDateString()}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Role</dt><dd className="font-medium capitalize">{account.role}</dd></div></dl><div className="mt-4 grid gap-3 border-t border-slate-200 pt-4"><div><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Change role</p><UserRoleForm id={account.id} role={account.role} isSelf={account.id === user.id} idSuffix="mobile" /></div><div><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Access status</p><UserStatusForm id={account.id} status={account.account_status} isSelf={account.id === user.id} /></div></div></article>)}</div>
        {accounts.length === 0 ? <p className="p-6 text-center text-sm text-slate-600">No accounts match these filters.</p> : null}<p className="mt-3 text-xs text-slate-500">Showing up to 500 profiles. Your own administrator access and the last active administrator are protected.</p></>}</section>
  </DashboardShell>;
}
