import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { StaffCreateForm } from "@/app/ui/staff-create-form";
import { StaffInviteForm } from "@/app/ui/staff-invite-form";

export const instant = false;

export default async function StaffAccountsPage() {
  await connection();
  await requireRole(["administrator"]);
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-5 py-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Staff accounts</h1>
        <p className="mt-2 text-slate-700">Only administrators can create librarian accounts. Email invitations remain available when SMTP delivery is configured.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <StaffCreateForm />
        <section className="grid content-start gap-3">
          <h2 className="text-lg font-semibold">Email invitation (delivery deferred)</h2>
          <p className="text-sm text-slate-600">Supabase&apos;s default email sender cannot deliver to ordinary addresses. Use this option only after an approved SMTP service is configured and tested.</p>
          <StaffInviteForm />
        </section>
      </div>
    </main>
  );
}
