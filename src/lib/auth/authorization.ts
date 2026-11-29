import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AppRole = "student" | "librarian" | "administrator";

export const ROLE_HOME: Record<AppRole, string> = {
  student: "/student",
  librarian: "/librarian",
  administrator: "/administrator",
};

export async function getAuthenticatedProfile() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("id, role, display_name, account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) return null;
  if (!["student", "librarian", "administrator"].includes(profile.role)) return null;

  if (profile.account_status === "suspended") {
    redirect("/account-suspended");
  }
  if (profile.account_status !== "active") return null;

  return {
    user,
    profile: { ...profile, role: profile.role as AppRole, account_status: "active" as const },
  };
}

export async function requireSignedIn() {
  const result = await getAuthenticatedProfile();
  if (!result) redirect("/login?message=Please%20sign%20in%20to%20continue.");
  if (result.user.app_metadata?.must_change_password === true) {
    redirect("/change-password");
  }
  return result;
}

export async function requirePasswordReplacement() {
  const result = await getAuthenticatedProfile();
  if (!result) redirect("/login?message=Please%20sign%20in%20to%20continue.");
  if (result.user.app_metadata?.must_change_password !== true) {
    redirect(ROLE_HOME[result.profile.role]);
  }
  return result;
}

export async function requireRole(allowedRoles: AppRole[]) {
  const result = await requireSignedIn();
  if (!allowedRoles.includes(result.profile.role)) {
    redirect(ROLE_HOME[result.profile.role]);
  }
  return result;
}

export function roleHome(role: string) {
  return Object.hasOwn(ROLE_HOME, role) ? ROLE_HOME[role as AppRole] : "/login";
}
