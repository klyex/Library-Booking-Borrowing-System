"use server";

import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/authorization";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

export type StaffInviteState = {
  error?: string;
  success?: string;
};

export type StaffCreateState = {
  error?: string;
  success?: string;
  temporaryPassword?: string;
};

function textField(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function validEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function requireVerifiedAdministrator() {
  const { user } = await requireRole(["administrator"]);
  const supabase = await createSupabaseServerClient();
  const { data: caller, error } = await supabase
    .from("users").select("role").eq("id", user.id).maybeSingle();
  if (error || caller?.role !== "administrator") {
    return { user: null, supabase: null };
  }
  return { user, supabase };
}

function createAuthAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) return null;
  return createSupabaseClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}

export async function createLibrarianAction(
  _previous: StaffCreateState,
  formData: FormData,
): Promise<StaffCreateState> {
  const { supabase } = await requireVerifiedAdministrator();
  if (!supabase) return { error: "Administrator access is required." };

  const email = textField(formData, "email").trim().toLowerCase();
  const displayName = textField(formData, "displayName").trim();
  if (!validEmail(email)) return { error: "Enter a valid account email address." };
  if (displayName.length < 1 || displayName.length > 120) {
    return { error: "Enter a display name of 1 to 120 characters." };
  }

  const authAdmin = createAuthAdmin();
  if (!authAdmin) return { error: "Staff account setup is not configured on this server." };

  // A high-entropy temporary credential exists only in server memory and the
  // one-time response shown to the verified administrator.
  const temporaryPassword = randomBytes(32).toString("base64url");
  // Confirm only this admin-created account; the project's global email
  // confirmation setting is not changed. Real onboarding needs library approval.
  const { data, error } = await authAdmin.auth.admin.createUser({
    email,
    password: temporaryPassword,
    email_confirm: true,
    user_metadata: { display_name: displayName },
    app_metadata: { must_change_password: true },
  });
  if (error || !data.user) {
    return { error: "The librarian account could not be created. Check the address or contact the project administrator." };
  }

  const { error: roleError } = await supabase.rpc("admin_set_user_role", {
    p_user_id: data.user.id,
    p_role: "librarian",
  });
  if (roleError) {
    // Do not return the generated credential if role assignment did not finish.
    // The Auth account remains inaccessible without this undisclosed credential.
    return { error: "The account was created but role setup needs administrator follow-up. Do not provide credentials for it." };
  }

  revalidatePath("/administrator/users");
  return {
    success: "Librarian account created. Give the temporary password to its owner through a private channel.",
    temporaryPassword,
  };
}

export async function inviteStaffAction(
  _previous: StaffInviteState,
  formData: FormData,
): Promise<StaffInviteState> {
  const { user } = await requireRole(["administrator"]);
  const emailValue = formData.get("email");
  const roleValue = formData.get("role");
  const email = typeof emailValue === "string" ? emailValue.trim().toLowerCase() : "";
  if (!validEmail(email)) {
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
