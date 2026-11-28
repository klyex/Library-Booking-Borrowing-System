import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { moduleForRole } from "@/app/ui/dashboard-navigation";
import { ModulePlaceholder } from "@/app/ui/module-placeholder";

export const instant = false;

export default async function StudentModulePage({ params }: { params: Promise<{ module: string }> }) {
  await connection();
  const { profile } = await requireRole(["student"]);
  const { module } = await params;
  const item = moduleForRole("student", module);
  if (!item) notFound();
  return <ModulePlaceholder role="student" displayName={profile.display_name} item={item} />;
}
