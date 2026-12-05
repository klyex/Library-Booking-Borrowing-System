import { connection } from "next/server";
import { requireSignedIn } from "@/lib/auth/authorization";
import { roleLabel } from "@/app/ui/dashboard-navigation";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { PasswordChangeForm } from "@/app/ui/password-change-form";
import { AccountInitials } from "@/app/ui/student-dashboard-shell";

export const instant = false;

export default async function AccountSettingsPage() {
  await connection();
  const { user, profile } = await requireSignedIn();

  return <DashboardShell role={profile.role} displayName={profile.display_name} activeSlug="account-settings" pageTitle="Account settings">
    <div className="mx-auto grid w-full max-w-2xl gap-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-library-navy sm:text-3xl">Account settings</h1>
        <p className="mt-1 text-sm text-slate-600">Manage your profile and password.</p>
      </header>

      <section aria-labelledby="account-details-heading" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 id="account-details-heading" className="sr-only">Account details</h2>
        <div className="flex min-w-0 items-start gap-4">
          <AccountInitials displayName={profile.display_name} role={profile.role} />
          <dl className="min-w-0 flex-1">
            <div><dt className="sr-only">Display name</dt><dd className="break-words text-base font-bold text-slate-950">{profile.display_name || "Not provided"}</dd></div>
            <div className="mt-1"><dt className="sr-only">Email</dt><dd className="break-all text-sm text-slate-600">{user.email || "Not available"}</dd></div>
            <div className="mt-2"><dt className="sr-only">Role</dt><dd><span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-library-blue">{roleLabel[profile.role]}</span></dd></div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="change-password-heading" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 id="change-password-heading" className="text-lg font-bold text-library-navy">Change password</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">Use at least 12 characters. You will sign in again after updating your password.</p>
        <div className="mt-4 max-w-xl"><PasswordChangeForm mode="account" /></div>
      </section>
    </div>
  </DashboardShell>;
}
