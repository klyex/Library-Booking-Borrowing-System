import type { AppRole } from "@/lib/auth/authorization";
import { WorkspaceDashboardShell } from "@/app/ui/student-dashboard-shell";

export function DashboardShell({ role, displayName, activeSlug, children }: { role: AppRole; displayName: string | null; activeSlug?: string; children: React.ReactNode }) {
  return <WorkspaceDashboardShell role={role} displayName={displayName} activeSlug={activeSlug}>{children}</WorkspaceDashboardShell>;
}
