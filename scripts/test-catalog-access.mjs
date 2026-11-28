import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const envPath = resolve(process.cwd(), ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const accounts = [
  ["student", process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  ["librarian", process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
  ["administrator", process.env.PHASE5_ADMIN_EMAIL, process.env.PHASE5_ADMIN_PASSWORD],
];
assert.ok(url && key && accounts.every(([, email, password]) => email && password));
assert.ok(accounts.every(([, email]) => email.endsWith("@example.test")), "Only synthetic accounts may be used.");

function makeClient() {
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
}
const sessions = new Map();
const cleanup = { bookId: null, copyId: null, adminBookId: null };
function pass(message) { process.stdout.write(`PASS ${message}\n`); }

try {
  for (const [role, email, password] of accounts) {
    const client = makeClient();
    const { error } = await client.auth.signInWithPassword({ email, password });
    assert.equal(error, null, `${role} sign-in failed.`);
    const { data: { user } } = await client.auth.getUser();
    assert.ok(user);
    const { data: profile, error: profileError } = await client.from("users").select("role").eq("id", user.id).single();
    assert.equal(profileError, null);
    assert.equal(profile.role, role);
    sessions.set(role, client);
    assert.ok(user.id);
  }
  pass("synthetic student, librarian, and administrator sessions match database roles");

  const staffBookResult = await sessions.get("librarian").from("books").insert({ title: `SYNTHETIC access test ${crypto.randomUUID()}`, author: "Synthetic Test Author", category: "Synthetic Testing" }).select("id,title").single();
  assert.equal(staffBookResult.error, null, "Librarian book creation should be allowed.");
  const bookId = staffBookResult.data.id;
  cleanup.bookId = bookId;
  const student = sessions.get("student");
  const visibleBook = await student.from("books").select("id,is_active").eq("id", bookId).single();
  assert.equal(visibleBook.error, null);
  const studentInsert = await student.from("books").insert({ title: "SYNTHETIC unauthorized attempt", author: "Synthetic Test Author" });
  assert.ok(studentInsert.error, "Student book insert must be rejected.");
  const studentUpdate = await student.from("books").update({ title: "SYNTHETIC unauthorized edit" }).eq("id", bookId).select("id");
  assert.equal(studentUpdate.error, null);
  assert.equal(studentUpdate.data.length, 0, "Student update must affect no book rows.");
  const studentDelete = await student.from("books").delete().eq("id", bookId).select("id");
  assert.equal(studentDelete.error, null);
  assert.equal(studentDelete.data.length, 0, "Student delete must affect no book rows.");
  pass("students can read active catalog records but cannot create, update, or delete inventory");

  const copyResult = await sessions.get("librarian").from("book_copies").insert({ book_id: bookId, copy_code: `SYNTH-${crypto.randomUUID()}` }).select("id,copy_code").single();
  assert.equal(copyResult.error, null, "Librarian copy creation should be allowed.");
  const copyId = copyResult.data.id;
  cleanup.copyId = copyId;
  const copyCode = copyResult.data.copy_code;
  const duplicateCopy = await sessions.get("librarian").from("book_copies").insert({ book_id: bookId, copy_code: copyCode });
  assert.equal(duplicateCopy.error?.code, "23505", "Duplicate copy identifiers must fail the unique constraint.");
  const studentCopyUpdate = await student.from("book_copies").update({ copy_code: `SYNTH-STUDENT-${crypto.randomUUID()}` }).eq("id", copyId).select("id");
  assert.equal(studentCopyUpdate.error, null);
  assert.equal(studentCopyUpdate.data.length, 0, "Student copy-code update must affect no rows.");
  const studentCopyInsert = await student.from("book_copies").insert({ book_id: bookId, copy_code: `SYNTH-STUDENT-${crypto.randomUUID()}` });
  assert.ok(studentCopyInsert.error, "Student copy creation must be rejected.");
  const studentStatus = await student.rpc("set_book_copy_unavailable", { p_copy_id: copyId, p_unavailable: true });
  assert.ok(studentStatus.error, "Student status change must be rejected by the protected function.");
  pass("duplicate copy IDs and all student copy-management attempts are denied");

  const duplicateUpdate = await sessions.get("librarian").from("book_copies").update({ copy_code: copyCode }).eq("id", copyId);
  assert.equal(duplicateUpdate.error, null);
  const unavailable = await sessions.get("librarian").rpc("set_book_copy_unavailable", { p_copy_id: copyId, p_unavailable: true });
  assert.equal(unavailable.error, null);
  const restored = await sessions.get("librarian").rpc("set_book_copy_unavailable", { p_copy_id: copyId, p_unavailable: false });
  assert.equal(restored.error, null);
  const blockedBookDelete = await sessions.get("librarian").from("books").delete().eq("id", bookId);
  assert.equal(blockedBookDelete.error?.code, "23503", "A book with copies must be protected by its foreign key.");
  const deleteCopy = await sessions.get("librarian").from("book_copies").delete().eq("id", copyId);
  assert.equal(deleteCopy.error, null);
  const deleteBook = await sessions.get("librarian").from("books").delete().eq("id", bookId).select("id");
  assert.equal(deleteBook.error, null);
  assert.equal(deleteBook.data.length, 1, "Eligible empty book should be deletable.");
  cleanup.bookId = null;
  cleanup.copyId = null;
  pass("librarian copy-code edit, protected status transitions, FK protection, and eligible deletion pass");

  const adminBook = await sessions.get("administrator").from("books").insert({ title: `SYNTHETIC admin test ${crypto.randomUUID()}`, author: "Synthetic Test Author" }).select("id").single();
  assert.equal(adminBook.error, null, "Administrator book creation should be allowed.");
  cleanup.adminBookId = adminBook.data.id;
  const adminUpdate = await sessions.get("administrator").from("books").update({ title: "SYNTHETIC admin test updated" }).eq("id", adminBook.data.id);
  assert.equal(adminUpdate.error, null);
  const adminDelete = await sessions.get("administrator").from("books").delete().eq("id", adminBook.data.id).select("id");
  assert.equal(adminDelete.error, null);
  assert.equal(adminDelete.data.length, 1);
  cleanup.adminBookId = null;
  pass("administrator inventory permissions pass with temporary synthetic records");
} finally {
  const librarian = sessions.get("librarian");
  if (librarian && cleanup.copyId) await librarian.from("book_copies").delete().eq("id", cleanup.copyId);
  if (librarian && cleanup.bookId) await librarian.from("books").delete().eq("id", cleanup.bookId);
  const administrator = sessions.get("administrator");
  if (administrator && cleanup.adminBookId) await administrator.from("books").delete().eq("id", cleanup.adminBookId);
  for (const client of sessions.values()) await client.auth.signOut();
}

process.stdout.write("\nHosted catalog access checks passed. Only synthetic records were used; credentials and tokens were not printed.\n");
