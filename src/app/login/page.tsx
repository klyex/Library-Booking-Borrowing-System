import { LoginForm } from "@/app/ui/auth-form";
import { getAuthenticatedProfile, roleHome } from "@/lib/auth/authorization";
import { AuthLayout } from "@/app/ui/auth-layout";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // Resolve request-specific search parameters before creating the Supabase
  // client. This keeps Vercel preview builds from requiring runtime secrets
  // while prerendering the login page.
  const params = await searchParams;
  await connection();
  const current = await getAuthenticatedProfile();
  if (current) redirect(roleHome(current.profile.role));

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to Library Desk"
      description="Use the email and password for your library account."
    >
      <LoginForm message={Array.isArray(params.message) ? params.message[0] : params.message} />
    </AuthLayout>
  );
}
