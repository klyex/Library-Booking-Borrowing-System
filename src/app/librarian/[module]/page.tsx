import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { moduleForRole } from "@/app/ui/dashboard-navigation";
import { ModulePlaceholder } from "@/app/ui/module-placeholder";

export const instant = false;

export default async function LibrarianModulePage({ params }: { params: Promise<{ module: string }> }) {
  await connection();
  const { profile } = await requireRole(["librarian"]);
  const { module } = await params;
  const item = moduleForRole("librarian", module);
  if (!item) notFound();
  return <ModulePlaceholder role="librarian" displayName={profile.display_name} item={item} />;
}
