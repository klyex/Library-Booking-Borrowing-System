import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
  if (match && process.env[match[1]] === undefined) {
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[match[1]] = value;
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const credentials = {
  student: [process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  librarian: [process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
  administrator: [process.env.PHASE5_ADMIN_EMAIL, process.env.PHASE5_ADMIN_PASSWORD],
};
assert.ok(url && key && Object.values(credentials).flat().every(Boolean), "Configure authorized synthetic test accounts in ignored .env.local.");
assert.ok(Object.values(credentials).every(([email]) => email.endsWith("@example.test")), "This test accepts only synthetic example.test accounts.");

const clients = Object.fromEntries(Object.keys(credentials).map((role) => [role, createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } })]));
const ids = {};
let createdPolicyId;
let studentSuspended = false;
let studentRoleChanged = false;
let secondAdminActive = false;
let primaryAdminSuspended = false;
const tag = crypto.randomUUID();
const policyTitle = `SYNTHETIC Phase 10 policy test ${tag}`;
function pass(text) { process.stdout.write(`PASS ${text}\n`); }

try {
  for (const [role, client] of Object.entries(clients)) {
    const [email, password] = credentials[role];
    const { error } = await client.auth.signInWithPassword({ email, password });
    assert.equal(error, null, `${role} synthetic sign-in must succeed.`);
    const { data: { user }, error: authError } = await client.auth.getUser();
    assert.equal(authError, null);
    ids[role] = user.id;
    const { data: profile, error: profileError } = await client.from("users").select("id, role, account_status").eq("id", user.id).single();
    assert.equal(profileError, null);
    assert.deepEqual(profile, { id: user.id, role, account_status: "active" });
  }
  pass("all three synthetic roles authenticate with active account profiles");

  const student = clients.student;
  const librarian = clients.librarian;
  const administrator = clients.administrator;
  const studentProfiles = await student.from("users").select("id");
  assert.equal(studentProfiles.error, null);
  assert.deepEqual(studentProfiles.data.map((row) => row.id), [ids.student]);
  for (const client of [student, librarian]) {
    assert.ok((await client.rpc("admin_set_user_role", { p_user_id: ids.student, p_role: "administrator" })).error);
    assert.ok((await client.rpc("admin_set_user_status", { p_user_id: ids.student, p_status: "suspended" })).error);
    assert.ok((await client.rpc("set_library_policy_classification", { p_policy_id: crypto.randomUUID(), p_classification: "official" })).error);
  }
  assert.ok((await administrator.rpc("admin_set_user_role", { p_user_id: ids.administrator, p_role: "student" })).error, "Admin self-demotion must fail.");
  assert.ok((await administrator.rpc("admin_set_user_status", { p_user_id: ids.administrator, p_status: "suspended" })).error, "Admin self-suspension must fail.");
  assert.ok((await student.from("users").update({ account_status: "suspended" }).eq("id", ids.student)).error, "Direct status changes must not be granted.");
  pass("student and librarian cannot perform administrator operations; admin cannot self-demote or suspend self; direct status writes are denied");

  const changeRole = await administrator.rpc("admin_set_user_role", { p_user_id: ids.student, p_role: "librarian" });
  assert.equal(changeRole.error, null);
  studentRoleChanged = true;
  const changedProfile = await administrator.from("users").select("role").eq("id", ids.student).single();
  assert.equal(changedProfile.data.role, "librarian");
  const restoreRole = await administrator.rpc("admin_set_user_role", { p_user_id: ids.student, p_role: "student" });
  assert.equal(restoreRole.error, null);
  studentRoleChanged = false;
  pass("administrator can change another profile role and restore the synthetic account");

  const suspend = await administrator.rpc("admin_set_user_status", { p_user_id: ids.student, p_status: "suspended" });
  assert.equal(suspend.error, null);
  studentSuspended = true;
  const [ownProfile, protectedBooks, protectedReservations, protectedLoans, protectedRpc] = await Promise.all([
    student.from("users").select("id, account_status").eq("id", ids.student).single(),
    student.from("books").select("id"),
    student.from("reservations").select("id"),
    student.from("borrowings").select("id"),
    student.rpc("admin_set_user_role", { p_user_id: ids.student, p_role: "administrator" }),
  ]);
  assert.equal(ownProfile.data.account_status, "suspended");
  assert.equal(protectedBooks.data.length, 0);
  assert.equal(protectedReservations.data.length, 0);
  assert.equal(protectedLoans.data.length, 0);
  assert.ok(protectedRpc.error);
  const reactivate = await administrator.rpc("admin_set_user_status", { p_user_id: ids.student, p_status: "active" });
  assert.equal(reactivate.error, null);
  studentSuspended = false;
  pass("suspending an existing session blocks protected RLS reads and privileged RPCs; own profile remains visible and admin reactivation restores access");

  const promoteSyntheticLibrarian = await administrator.rpc("admin_set_user_role", { p_user_id: ids.librarian, p_role: "administrator" });
  assert.equal(promoteSyntheticLibrarian.error, null);
  secondAdminActive = true;
  const suspendOriginalAdmin = await librarian.rpc("admin_set_user_status", { p_user_id: ids.administrator, p_status: "suspended" });
  assert.equal(suspendOriginalAdmin.error, null);
  primaryAdminSuspended = true;
  const lastAdminDemotion = await librarian.rpc("admin_set_user_role", { p_user_id: ids.administrator, p_role: "student" });
  assert.equal(lastAdminDemotion.error?.code, "23514", "The only remaining active administrator must not be removed.");
  const lastAdminSuspension = await librarian.rpc("admin_set_user_status", { p_user_id: ids.administrator, p_status: "suspended" });
  assert.equal(lastAdminSuspension.error?.code, "23514", "The only remaining active administrator must not be suspended.");
  assert.equal((await librarian.from("users").select("id, role, account_status").eq("id", ids.librarian).single()).data.account_status, "active");
  assert.equal((await librarian.from("users").select("id, role, account_status").eq("id", ids.administrator).single()).data.account_status, "suspended");
  assert.equal((await librarian.rpc("admin_set_user_status", { p_user_id: ids.administrator, p_status: "active" })).error, null);
  primaryAdminSuspended = false;
  assert.equal((await administrator.rpc("admin_set_user_role", { p_user_id: ids.librarian, p_role: "librarian" })).error, null);
  secondAdminActive = false;
  pass("last-active-administrator guards reject demotion and suspension while a synthetic librarian serves as the sole active administrator; original roles and status are restored");

  const created = await administrator.from("library_policies").insert({ title: policyTitle, content: "Synthetic test fixture only; not an official library policy.", version: 1 }).select("id, status, classification").single();
  assert.equal(created.error, null);
  createdPolicyId = created.data.id;
  assert.equal(created.data.status, "draft");
  assert.equal(created.data.classification, "provisional");
  const updateDraft = await administrator.from("library_policies").update({ content: "Edited synthetic policy fixture; not a library rule." }).eq("id", createdPolicyId);
  assert.equal(updateDraft.error, null);
  const studentDrafts = await student.from("library_policies").select("id").eq("id", createdPolicyId);
  assert.equal(studentDrafts.data.length, 0);
  assert.equal((await administrator.rpc("set_library_policy_classification", { p_policy_id: createdPolicyId, p_classification: "official" })).error?.code, "23514", "A draft cannot be marked official.");
  const publish = await administrator.rpc("publish_library_policy", { p_policy_id: createdPolicyId });
  assert.equal(publish.error, null);
  const approvedFixture = await administrator.from("library_policies").select("status, classification").eq("id", createdPolicyId).single();
  assert.deepEqual(approvedFixture.data, { status: "approved", classification: "provisional" });
  assert.ok((await librarian.rpc("set_library_policy_classification", { p_policy_id: createdPolicyId, p_classification: "official" })).error);
  assert.equal((await administrator.from("library_policies").update({ content: "Attempt to rewrite history." }).eq("id", createdPolicyId)).error?.code, "23514");
  const retire = await administrator.rpc("retire_library_policy", { p_policy_id: createdPolicyId });
  assert.equal(retire.error, null);
  const retired = await administrator.from("library_policies").select("status, classification, content").eq("id", createdPolicyId).single();
  assert.deepEqual(retired.data, { status: "retired", classification: "provisional", content: "Edited synthetic policy fixture; not a library rule." });
  pass("policy draft create/edit, provisional default, student draft privacy, approval, official-classification restrictions, immutable approved text, and retirement preserve history");

  process.stdout.write("\nHosted administrator access tests passed. A clearly labeled synthetic policy test record was retained as retired; no credentials or tokens were printed.\n");
} finally {
  if (studentSuspended) await clients.administrator.rpc("admin_set_user_status", { p_user_id: ids.student, p_status: "active" });
  if (studentRoleChanged) await clients.administrator.rpc("admin_set_user_role", { p_user_id: ids.student, p_role: "student" });
  if (primaryAdminSuspended) await clients.librarian.rpc("admin_set_user_status", { p_user_id: ids.administrator, p_status: "active" });
  if (secondAdminActive) await clients.administrator.rpc("admin_set_user_role", { p_user_id: ids.librarian, p_role: "librarian" });
  for (const client of Object.values(clients)) await client.auth.signOut();
}
