"use server";

import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedProfile, roleHome } from "@/lib/auth/authorization";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

export type PasswordChangeState = { error?: string };

function textField(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function replaceTemporaryPasswordAction(
  _previous: PasswordChangeState,
  formData: FormData,
): Promise<PasswordChangeState> {
  const account = await getAuthenticatedProfile();
  if (!account) redirect("/login");
  if (account.user.app_metadata?.must_change_password !== true) {
    redirect(roleHome(account.profile.role));
  }

  const currentPassword = textField(formData, "currentPassword");
  const newPassword = textField(formData, "newPassword");
  const confirmation = textField(formData, "confirmPassword");
  if (currentPassword.length === 0 || newPassword.length < 12) {
    return { error: "Enter the temporary password and a new password with at least 12 characters." };
  }
  if (newPassword === currentPassword) {
    return { error: "Choose a password different from the temporary password." };
  }
  if (newPassword !== confirmation) {
    return { error: "The new passwords do not match." };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey || !account.user.email) {
    return { error: "The password replacement could not be completed. Contact the project administrator." };
  }

  const supabase = await createSupabaseServerClient();
  const { error: passwordError } = await supabase.auth.updateUser({
    password: newPassword,
    current_password: currentPassword,
  });
  if (passwordError) return { error: "The temporary password could not be verified. Check it and try again." };

  const authAdmin = createSupabaseClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { error: metadataError } = await authAdmin.auth.admin.updateUserById(account.user.id, {
    app_metadata: { ...account.user.app_metadata, must_change_password: false },
  });
  if (metadataError) {
    return { error: "Your password changed, but this account still needs administrator assistance before normal access." };
  }

  revalidatePath("/");
  redirect(roleHome(account.profile.role));
}
