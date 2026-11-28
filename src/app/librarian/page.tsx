import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { RoleLanding } from "@/app/ui/role-landing";

export const instant = false;

export default async function LibrarianDashboard() {
  await connection();
  const { profile } = await requireRole(["librarian"]);
  return <RoleLanding role="librarian" displayName={profile.display_name} />;
}
