import { connection } from "next/server";
import { requireSignedIn } from "@/lib/auth/authorization";
import { roleLabel } from "@/app/ui/dashboard-navigation";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { PasswordChangeForm } from "@/app/ui/password-change-form";

export const instant = false;

export default async function AccountSettingsPage() {
  await connection();
  const { user, profile } = await requireSignedIn();

  return <DashboardShell role={profile.role} displayName={profile.display_name} pageTitle="Account settings">
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Account</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-library-navy sm:text-3xl">Account settings</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Review your account details and change your password securely.</p>
      </header>

      <section aria-labelledby="account-details-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 id="account-details-heading" className="text-lg font-bold text-library-navy">Account details</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Display name</dt><dd className="mt-1 break-words text-sm font-medium text-slate-950">{profile.display_name || "Not provided"}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</dt><dd className="mt-1 break-all text-sm font-medium text-slate-950">{user.email || "Not available"}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role</dt><dd className="mt-1 text-sm font-medium text-slate-950">{roleLabel[profile.role]}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="change-password-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 id="change-password-heading" className="text-lg font-bold text-library-navy">Change password</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">Enter your current password and choose a new password with at least 12 characters. You will need to sign in again after the change.</p>
        <div className="mt-5"><PasswordChangeForm mode="account" /></div>
      </section>
    </div>
  </DashboardShell>;
}
