"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROLE_HOME, roleHome } from "@/lib/auth/authorization";

export type AuthFormState = {
  error?: string;
  success?: string;
};

function textField(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function redirectToUserHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (user.app_metadata?.must_change_password === true) {
    redirect("/change-password");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  redirect(roleHome(profile?.role ?? ""));
}

export async function loginAction(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = textField(formData, "email").trim().toLowerCase();
  const password = textField(formData, "password");
  if (!validEmail(email) || password.length === 0) {
    return { error: "Enter a valid email and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Sign-in failed. Check your details and try again." };

  await redirectToUserHome();
  return {};
}

export async function registerAction(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const displayName = textField(formData, "displayName").trim();
  const email = textField(formData, "email").trim().toLowerCase();
  const password = textField(formData, "password");
  const confirmation = textField(formData, "confirmPassword");

  if (displayName.length < 1 || displayName.length > 120) {
    return { error: "Enter a display name of 1 to 120 characters." };
  }
  if (!validEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Use a password with at least 8 characters." };
  if (password !== confirmation) return { error: "The passwords do not match." };

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: `${siteUrl}/auth/callback`,
    },
  });
  if (error) return { error: "Registration could not be completed. Check the details or contact the project administrator." };

  if (data.session && data.user) {
    await supabase.from("users").update({ display_name: displayName }).eq("id", data.user.id);
    redirect(ROLE_HOME.student);
  }

  return { success: "Account request received. Check your email for the confirmation link before signing in." };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login?message=You%20have%20signed%20out.");
}
