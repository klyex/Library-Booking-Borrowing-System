import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

// Read only this ignored local file. Values are never printed or written by this script.
const envPath = resolve(process.cwd(), ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      process.env[match[1]] = value;
    }
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const accounts = [
  { role: "student", email: process.env.PHASE5_STUDENT_EMAIL, password: process.env.PHASE5_STUDENT_PASSWORD },
  { role: "librarian", email: process.env.PHASE5_LIBRARIAN_EMAIL, password: process.env.PHASE5_LIBRARIAN_PASSWORD },
  { role: "administrator", email: process.env.PHASE5_ADMIN_EMAIL, password: process.env.PHASE5_ADMIN_PASSWORD },
];

assert.ok(url && publishableKey, "Supabase URL and publishable key must be set in .env.local.");
assert.ok(accounts.every((account) => account.email && account.password), "Set all three synthetic test account emails and passwords in .env.local.");
assert.ok(accounts.every((account) => account.email.endsWith("@example.test")), "Use only reserved synthetic @example.test addresses.");

function client() {
  return createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}

function passed(name) {
  process.stdout.write(`PASS ${name}\n`);
}

const sessions = new Map();
const userIds = new Map();
try {
  const anonymous = client();
  const anonymousProfileRead = await anonymous.from("users").select("id");
  assert.ok(anonymousProfileRead.error, "Anonymous profile access must be denied.");
  passed("anonymous profile access is denied");

  for (const account of accounts) {
    const supabase = client();
    const { error } = await supabase.auth.signInWithPassword({ email: account.email, password: account.password });
    assert.equal(error, null, `${account.role} test sign-in must succeed.`);
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    assert.equal(userError, null, `${account.role} authenticated user must be verifiable.`);
    assert.ok(user, `${account.role} account must have a user.`);
    userIds.set(account.role, user.id);
    const { data: profile, error: profileError } = await supabase
      .from("users").select("id, role").eq("id", user.id).single();
    assert.equal(profileError, null, `${account.role} must read its own profile.`);
    assert.equal(profile.role, account.role, `${account.role} account must have its expected database role.`);
    sessions.set(account.role, supabase);
  }

  const syntheticIds = [...userIds.values()];
  for (const account of accounts) {
    const supabase = sessions.get(account.role);
    const { data: visibleProfiles, error } = await supabase
      .from("users").select("id, role").in("id", syntheticIds);
    assert.equal(error, null, `${account.role} profile visibility query must succeed.`);
    if (account.role === "student") {
      assert.deepEqual(visibleProfiles.map((profile) => profile.id), [userIds.get("student")]);
      const { error: directRoleError } = await supabase
        .from("users").update({ role: "administrator" }).eq("id", userIds.get("student"));
      assert.ok(directRoleError, "Students must not directly update their role.");
      const { error: roleRpcError } = await supabase.rpc("admin_set_user_role", {
        p_user_id: userIds.get("student"), p_role: "administrator",
      });
      assert.ok(roleRpcError, "Students must not call the administrator role function.");
    }
    if (account.role === "librarian") {
      assert.equal(visibleProfiles.length, 3, "Librarians can read all synthetic profiles.");
      const { error: roleRpcError } = await supabase.rpc("admin_set_user_role", {
        p_user_id: userIds.get("student"), p_role: "librarian",
      });
      assert.ok(roleRpcError, "Librarians must not assign application roles.");
    }
    if (account.role === "administrator") {
      assert.equal(visibleProfiles.length, 3, "Administrators can read all synthetic profiles.");
      const { error: selfRoleError } = await supabase.rpc("admin_set_user_role", {
        p_user_id: userIds.get("administrator"), p_role: "student",
      });
      assert.ok(selfRoleError, "Administrators must not change their own role.");
      const { error: adminAssignError } = await supabase.rpc("admin_set_user_role", {
        p_user_id: userIds.get("student"), p_role: "student",
      });
      assert.equal(adminAssignError, null, "An administrator can use the protected role function for another account.");
    }

    const { error: refreshError } = await supabase.auth.refreshSession();
    assert.equal(refreshError, null, `${account.role} session refresh must succeed.`);
    const { data: refreshed } = await supabase.auth.getUser();
    assert.ok(refreshed.user, `${account.role} remains authenticated after refresh.`);
    await supabase.auth.signOut();
    const { data: signedOut } = await supabase.auth.getUser();
    assert.equal(signedOut.user, null, `${account.role} logout must clear its session.`);
    passed(`${account.role} profile visibility, role boundaries, session refresh, and logout`);
  }

  process.stdout.write("\nSynthetic Auth API checks passed. No credentials or tokens were printed.\n");
} finally {
  for (const supabase of sessions.values()) await supabase.auth.signOut();
}
