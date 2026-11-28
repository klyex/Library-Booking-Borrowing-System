"use server";

import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/authorization";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

export type StaffInviteState = {
  error?: string;
  success?: string;
};

export async function inviteStaffAction(
  _previous: StaffInviteState,
  formData: FormData,
): Promise<StaffInviteState> {
  const { user } = await requireRole(["administrator"]);
  const emailValue = formData.get("email");
  const roleValue = formData.get("role");
  const email = typeof emailValue === "string" ? emailValue.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: "Enter a valid staff email address." };
  }
  if (roleValue !== "librarian" && roleValue !== "administrator") {
    return { error: "Choose a librarian or administrator role." };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !publishableKey || !secretKey) {
    return { error: "Staff invitations need the server-only Supabase secret key to be configured." };
  }

  // Verify the database profile, not user metadata, before using an elevated Auth API.
  const supabase = await createSupabaseServerClient();
  const { data: caller, error: callerError } = await supabase
    .from("users").select("role").eq("id", user.id).maybeSingle();
  if (callerError || caller?.role !== "administrator") {
    return { error: "Administrator access is required." };
  }

  const authAdmin = createSupabaseClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await authAdmin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${siteUrl}/auth/callback`,
  });
  if (error || !data.user) return { error: "The staff invitation could not be sent. Check the address or contact the project administrator." };

  const { error: roleError } = await supabase.rpc("admin_set_user_role", {
    p_user_id: data.user.id,
    p_role: roleValue,
  });
  if (roleError) {
    return { error: "The invitation was sent, but role assignment needs administrator follow-up before the account is used." };
  }

  revalidatePath("/administrator/users");
  return { success: `Invitation sent for the ${roleValue} role.` };
}
