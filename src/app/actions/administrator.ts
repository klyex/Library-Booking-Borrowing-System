"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";

export type AdminActionState = { error?: string; success?: string };
const field = (data: FormData, key: string) => typeof data.get(key) === "string" ? String(data.get(key)).trim() : "";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const refresh = () => { revalidatePath("/administrator"); revalidatePath("/administrator/users"); revalidatePath("/administrator/policies"); revalidatePath("/administrator/reports"); };

export async function setUserRoleAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireRole(["administrator"]);
  const id = field(formData, "id"); const role = field(formData, "role");
  if (!uuid.test(id) || !["student", "librarian", "administrator"].includes(role)) return { error: "Choose a valid account and role." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_user_role", { p_user_id: id, p_role: role });
  if (error) return { error: friendly(error.message) };
  refresh(); return { success: "Account role updated." };
}

export async function setUserStatusAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireRole(["administrator"]);
  const id = field(formData, "id"); const status = field(formData, "status");
  if (!uuid.test(id) || !["active", "suspended"].includes(status)) return { error: "Choose a valid account status." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_user_status", { p_user_id: id, p_status: status });
  if (error) return { error: friendly(error.message) };
  refresh(); return { success: "Account status updated." };
}

export async function savePolicyAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireRole(["administrator"]);
  const id = field(formData, "id"); const title = field(formData, "title"); const content = field(formData, "content");
  if (title.length < 1 || title.length > 160 || content.length < 1 || content.length > 10000) return { error: "Enter a title (1–160 characters) and content (1–10,000 characters)." };
  const supabase = await createClient();
  if (id) {
    if (!uuid.test(id)) return { error: "Choose a valid draft." };
    const { error } = await supabase.from("library_policies").update({ title, content }).eq("id", id).eq("status", "draft");
    if (error) return { error: friendly(error.message) };
    revalidatePath("/administrator/policies"); return { success: "Draft updated. It remains provisional." };
  }
  const { data: versions, error: readError } = await supabase.from("library_policies").select("version").eq("title", title).order("version", { ascending: false }).limit(1);
  if (readError) return { error: "Could not check existing policy versions." };
  const { error } = await supabase.from("library_policies").insert({ title, content, version: (versions?.[0]?.version ?? 0) + 1 });
  if (error) return { error: friendly(error.message) };
  revalidatePath("/administrator/policies"); return { success: "New provisional draft created." };
}

export async function approvePolicyAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireRole(["administrator"]);
  const id = field(formData, "id"); if (!uuid.test(id)) return { error: "Choose a valid policy." };
  const supabase = await createClient(); const { error } = await supabase.rpc("publish_library_policy", { p_policy_id: id });
  if (error) return { error: friendly(error.message) };
  revalidatePath("/administrator/policies"); revalidatePath("/student/library-policies"); return { success: "Policy version approved in the prototype; it remains provisional until library approval is recorded." };
}

export async function retirePolicyAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireRole(["administrator"]);
  const id = field(formData, "id"); if (!uuid.test(id)) return { error: "Choose a valid policy." };
  const supabase = await createClient(); const { error } = await supabase.rpc("retire_library_policy", { p_policy_id: id });
  if (error) return { error: friendly(error.message) };
  revalidatePath("/administrator/policies"); return { success: "Policy version retired; history is retained." };
}

export async function classifyPolicyAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireRole(["administrator"]);
  const id = field(formData, "id"); const confirmation = field(formData, "confirmation");
  if (!uuid.test(id) || confirmation !== "library-approved") return { error: "Record library approval confirmation before marking a version official." };
  const supabase = await createClient(); const { error } = await supabase.rpc("set_library_policy_classification", { p_policy_id: id, p_classification: "official" });
  if (error) return { error: friendly(error.message) };
  revalidatePath("/administrator/policies"); return { success: "This approved version is marked official." };
}

function friendly(message: string) {
  if (message.includes("last active administrator")) return "The last active administrator cannot be removed or suspended.";
  if (message.includes("cannot change their own role") || message.includes("cannot suspend their own")) return "You cannot remove your own administrator access.";
  if (message.includes("approved policy versions are preserved")) return "Approved policy text is preserved. Create a new draft version instead.";
  if (message.includes("duplicate key")) return "That policy title and version already exists.";
  return "The change was blocked by a security or data rule. Check the record and try again.";
}
