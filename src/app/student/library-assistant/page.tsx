import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { LibraryAssistantChat } from "@/app/ui/library-assistant-chat";

export const instant = false;

export default async function StudentLibraryAssistantPage() {
  await connection();
  const { profile } = await requireRole(["student"]);
  return <DashboardShell role="student" displayName={profile.display_name} activeSlug="library-assistant">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Student support</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Library AI assistant</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">This assistant can provide general guidance from officially approved library information available in the system. It cannot access student records or make changes.</p></div>
    <LibraryAssistantChat />
  </DashboardShell>;
}
