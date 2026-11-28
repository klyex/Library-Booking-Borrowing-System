import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { moduleForRole } from "@/app/ui/dashboard-navigation";
import { ModulePlaceholder } from "@/app/ui/module-placeholder";

export const instant = false;

export default async function AdministratorModulePage({ params }: { params: Promise<{ module: string }> }) {
  await connection();
  const { profile } = await requireRole(["administrator"]);
  const { module } = await params;
  const item = moduleForRole("administrator", module);
  if (!item || item.available) notFound();
  return <ModulePlaceholder role="administrator" displayName={profile.display_name} item={item} />;
}
