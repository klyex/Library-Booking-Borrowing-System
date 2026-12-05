"use server";

import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedProfile, roleHome } from "@/lib/auth/authorization";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

export type PasswordChangeState = { error?: string };

const MIN_PASSWORD_LENGTH = 12;

function textField(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function validatePasswordChange(currentPassword: string, newPassword: string, confirmation: string) {
  if (currentPassword.length === 0) return "Enter your current password.";
  if (newPassword.length < MIN_PASSWORD_LENGTH) return `Use a new password with at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (newPassword === currentPassword) return "Choose a new password different from your current password.";
  if (newPassword !== confirmation) return "The new passwords do not match.";
  return null;
}

async function verifyCurrentPassword(email: string, password: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return false;

  const verifier = createSupabaseClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { error } = await verifier.auth.signInWithPassword({ email, password });
  return !error;
}

async function changeAuthenticatedPassword(account: Awaited<ReturnType<typeof getAuthenticatedProfile>>, currentPassword: string, newPassword: string) {
  if (!account?.user.email) return { error: "The password could not be changed. Contact the project administrator." };
  if (!(await verifyCurrentPassword(account.user.email, currentPassword))) {
    return { error: "The current password could not be verified. Check it and try again." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: "The password could not be changed. Check the requirements and try again." };

  // End all sessions after a credential change. The user is sent to sign in again
  // so a stale browser session cannot continue using the previous credential.
  await supabase.auth.signOut({ scope: "global" });
  revalidatePath("/");
  return null;
}

export async function changePasswordAction(
  _previous: PasswordChangeState,
  formData: FormData,
): Promise<PasswordChangeState> {
  const account = await getAuthenticatedProfile();
  if (!account) redirect("/login");
  if (account.user.app_metadata?.must_change_password === true) redirect("/change-password");

  const currentPassword = textField(formData, "currentPassword");
  const newPassword = textField(formData, "newPassword");
  const confirmation = textField(formData, "confirmPassword");
  const validationError = validatePasswordChange(currentPassword, newPassword, confirmation);
  if (validationError) return { error: validationError };

  const result = await changeAuthenticatedPassword(account, currentPassword, newPassword);
  if (result?.error) return result;
  redirect("/login?message=Password%20changed.%20Please%20sign%20in%20again.");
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
  const validationError = validatePasswordChange(currentPassword, newPassword, confirmation);
  if (validationError) return { error: validationError.replace("current password", "temporary password") };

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
