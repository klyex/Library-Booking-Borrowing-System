import { LoginForm } from "@/app/ui/auth-form";
import { getAuthenticatedProfile, roleHome } from "@/lib/auth/authorization";
import { redirect } from "next/navigation";

export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // Resolve request-specific search parameters before creating the Supabase
  // client. This keeps Vercel preview builds from requiring runtime secrets
  // while prerendering the login page.
  const params = await searchParams;
  const current = await getAuthenticatedProfile();
  if (current) redirect(roleHome(current.profile.role));

  return (
    <main className="mx-auto grid w-full max-w-xl flex-1 content-center px-5 py-12">
      <section className="grid gap-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Sign in</h1>
          <p className="mt-2 text-sm text-slate-600">Use the email and password for your library account.</p>
        </div>
        <LoginForm message={Array.isArray(params.message) ? params.message[0] : params.message} />
      </section>
    </main>
  );
}
