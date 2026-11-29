import { RegistrationForm } from "@/app/ui/auth-form";
import { getAuthenticatedProfile, roleHome } from "@/lib/auth/authorization";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const instant = false;

export default async function RegisterPage() {
  await connection();
  const current = await getAuthenticatedProfile();
  if (current) redirect(roleHome(current.profile.role));

  return (
    <main className="mx-auto grid w-full max-w-xl flex-1 content-center px-5 py-12">
      <section className="grid gap-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Create a student account</h1>
          <p className="mt-2 text-sm text-slate-600">Registration creates a student profile. It cannot select a staff role.</p>
        </div>
        <RegistrationForm />
      </section>
    </main>
  );
}
