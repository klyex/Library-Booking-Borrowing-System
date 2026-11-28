import { requireRole } from "@/lib/auth/authorization";
import { RoleLanding } from "@/app/ui/role-landing";

export const instant = false;

export default async function StudentDashboard() {
  const { profile } = await requireRole(["student"]);
  return <RoleLanding role="student" displayName={profile.display_name} />;
}
