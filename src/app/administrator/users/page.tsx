import { requireRole } from "@/lib/auth/authorization";
import { StaffInviteForm } from "@/app/ui/staff-invite-form";

export const instant = false;

export default async function StaffAccountsPage() {
  await requireRole(["administrator"]);
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-5 py-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Staff accounts</h1>
        <p className="mt-2 text-slate-700">Only administrators can invite librarian or administrator accounts.</p>
      </div>
      <StaffInviteForm />
    </main>
  );
}
