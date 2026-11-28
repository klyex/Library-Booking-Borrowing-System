import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { RoleLanding } from "@/app/ui/role-landing";

export const instant = false;

export default async function AdministratorDashboard() {
  await connection();
  const { profile } = await requireRole(["administrator"]);
  return <RoleLanding role="administrator" displayName={profile.display_name} />;
}
