import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { StaffCreateForm } from "@/app/ui/staff-create-form";
import { StaffInviteForm } from "@/app/ui/staff-invite-form";
import { DashboardShell } from "@/app/ui/dashboard-shell";

export const instant = false;

export default async function StaffAccountsPage() {
  await connection();
  const { profile } = await requireRole(["administrator"]);
  return (
    <DashboardShell role="administrator" displayName={profile.display_name} activeSlug="users">
      <section className="mb-6 rounded-2xl bg-[#123b3a] p-6 text-white sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-100">Administrator</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Staff accounts</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50/90">Create and manage librarian access. Only administrators can use this page; temporary credentials must be replaced before normal account access.</p>
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <StaffCreateForm />
        <section className="grid content-start gap-3">
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">Email delivery is deferred until an approved SMTP service is configured and tested. This does not affect administrator-managed account creation.</p>
          <StaffInviteForm />
        </section>
      </div>
    </DashboardShell>
  );
}
