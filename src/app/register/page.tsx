import { RegistrationForm } from "@/app/ui/auth-form";
import { getAuthenticatedProfile, roleHome } from "@/lib/auth/authorization";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthLayout } from "@/app/ui/auth-layout";

export const instant = false;

export default async function RegisterPage() {
  await connection();
  const current = await getAuthenticatedProfile();
  if (current) redirect(roleHome(current.profile.role));

  return (
    <AuthLayout
      eyebrow="Join Library Desk"
      title="Create your student account"
      description="Sign up to explore the catalog and manage your library activity."
    >
      <RegistrationForm />
    </AuthLayout>
  );
}
