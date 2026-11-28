import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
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
const cleanupKey = process.env.SUPABASE_SECRET_KEY;
const credentials = {
  student: [process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  librarian: [process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
  administrator: [process.env.PHASE5_ADMIN_EMAIL, process.env.PHASE5_ADMIN_PASSWORD],
};
assert.ok(url && key && cleanupKey && Object.values(credentials).flat().every(Boolean), "Configure existing synthetic role accounts and server-only cleanup key in ignored .env.local.");
assert.ok(Object.values(credentials).every(([email]) => email.endsWith("@example.test")), "Only reserved synthetic role accounts may be used.");

function client(apiKey = key) {
  return createClient(url, apiKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
}
const accounts = { student: client(), otherStudent: client(), librarian: client(), administrator: client() };
const cleanup = client(cleanupKey);
const tag = crypto.randomUUID();
const created = { bookId: null, copyIds: [], reservationIds: [], borrowingIds: [] };
let temporaryStudentId = null;
let borrowedStudentId = null;
function pass(message) { process.stdout.write(`PASS ${message}\n`); }

try {
  for (const [role, account] of Object.entries({ student: accounts.student, librarian: accounts.librarian, administrator: accounts.administrator })) {
    const [email, password] = credentials[role];
    const { error } = await account.auth.signInWithPassword({ email, password });
    assert.equal(error, null, `${role} synthetic sign-in failed.`);
    const { data: { user } } = await account.auth.getUser();
    assert.ok(user);
    if (role === "student") borrowedStudentId = user.id;
    const { data: profile, error: profileError } = await account.from("users").select("role").eq("id", user.id).single();
    assert.equal(profileError, null);
    assert.equal(profile.role, role);
  }
  const email = `phase9-${crypto.randomUUID()}@example.test`;
  const password = randomBytes(32).toString("base64url");
  const { data: temporary, error: tempError } = await cleanup.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { display_name: "Synthetic Phase 9 Student" } });
  assert.equal(tempError, null);
  temporaryStudentId = temporary.user.id;
  const { error: otherLoginError } = await accounts.otherStudent.auth.signInWithPassword({ email, password });
  assert.equal(otherLoginError, null);
  const { data: otherProfile } = await accounts.otherStudent.from("users").select("role").eq("id", temporaryStudentId).single();
  assert.equal(otherProfile.role, "student");
  pass("existing librarian, administrator and student plus a disposable second synthetic student authenticated");

  const { data: book, error: bookError } = await accounts.librarian.from("books").insert({ title: `SYNTHETIC Phase 9 ${tag}`, author: "Synthetic Transaction Author", category: "Synthetic Testing" }).select("id").single();
  assert.equal(bookError, null);
  created.bookId = book.id;
  for (let index = 0; index < 4; index++) {
    const { data: copy, error } = await accounts.librarian.from("book_copies").insert({ book_id: book.id, copy_code: `SYNTH-P9-${tag.slice(0, 8)}-${index}` }).select("id").single();
    assert.equal(error, null);
    created.copyIds.push(copy.id);
  }

  const request = async (copyId, account = accounts.student) => {
    const { data, error } = await account.rpc("request_book_reservation", { p_copy_id: copyId });
    assert.equal(error, null);
    created.reservationIds.push(data);
    return data;
  };
  const pendingId = await request(created.copyIds[0]);
  const pendingDue = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const pendingAttempt = await accounts.librarian.rpc("create_book_loan", { p_student_id: borrowedStudentId, p_copy_id: created.copyIds[0], p_due_at: pendingDue, p_reservation_id: pendingId });
  assert.equal(pendingAttempt.error?.code, "23514", "A requested/unapproved reservation must not be borrowed.");
  const { data: pendingStatus } = await accounts.librarian.from("reservations").select("status").eq("id", pendingId).single();
  const { data: pendingCopy } = await accounts.librarian.from("book_copies").select("status").eq("id", created.copyIds[0]).single();
  assert.equal(pendingStatus.status, "requested");
  assert.equal(pendingCopy.status, "reserved");
  pass("unapproved pickup rejected without changing its reservation or copy");

  const approvedId = await request(created.copyIds[1]);
  assert.equal((await accounts.librarian.rpc("review_book_reservation", { p_reservation_id: approvedId, p_decision: "approved" })).error, null);
  const dueAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const studentLoanAttempt = await accounts.student.rpc("create_book_loan", { p_student_id: borrowedStudentId, p_copy_id: created.copyIds[1], p_due_at: dueAt, p_reservation_id: approvedId });
  assert.equal(studentLoanAttempt.error?.code, "42501", "Students cannot record loans.");
  const pastDueAttempt = await accounts.librarian.rpc("create_book_loan", { p_student_id: borrowedStudentId, p_copy_id: created.copyIds[1], p_due_at: new Date(Date.now() - 60_000).toISOString(), p_reservation_id: approvedId });
  assert.equal(pastDueAttempt.error?.code, "23514", "A due date in the past must be rejected.");
  const wrongStudentAttempt = await accounts.librarian.rpc("create_book_loan", { p_student_id: temporaryStudentId, p_copy_id: created.copyIds[1], p_due_at: dueAt, p_reservation_id: approvedId });
  assert.equal(wrongStudentAttempt.error?.code, "23514", "A different student cannot pick up the approved student's reservation.");
  const staffBorrowerAttempt = await accounts.librarian.rpc("create_book_loan", { p_student_id: (await accounts.librarian.auth.getUser()).data.user.id, p_copy_id: created.copyIds[3], p_due_at: dueAt, p_reservation_id: null });
  assert.equal(staffBorrowerAttempt.error?.code, "23514", "The borrower profile must have the Student role.");
  const { data: loanId, error: loanError } = await accounts.librarian.rpc("create_book_loan", { p_student_id: borrowedStudentId, p_copy_id: created.copyIds[1], p_due_at: dueAt, p_reservation_id: approvedId });
  assert.equal(loanError, null);
  created.borrowingIds.push(loanId);
  const { data: loan, error: loanReadError } = await accounts.librarian.from("borrowings").select("student_id,copy_id,reservation_id,borrowed_at,due_at,returned_at").eq("id", loanId).single();
  assert.equal(loanReadError, null);
  assert.equal(loan.student_id, borrowedStudentId);
  assert.equal(loan.copy_id, created.copyIds[1]);
  assert.equal(loan.reservation_id, approvedId);
  assert.ok(Math.abs(new Date(loan.due_at).getTime() - new Date(dueAt).getTime()) < 1000, "Saved return deadline must match the submitted timestamp.");
  assert.ok(Number.isFinite(new Date(loan.borrowed_at).getTime()));
  assert.ok(new Date(loan.due_at).getTime() > new Date(loan.borrowed_at).getTime(), "The recorded deadline must follow the database-recorded loan time.");
  const { data: fulfilled } = await accounts.librarian.from("reservations").select("status").eq("id", approvedId).single();
  const { data: loanCopy } = await accounts.librarian.from("book_copies").select("status").eq("id", created.copyIds[1]).single();
  assert.equal(fulfilled.status, "fulfilled");
  assert.equal(loanCopy.status, "on_loan");
  pass("approved pickup created one correctly linked loan with the selected deadline; mismatched student and past deadline were rejected; reservation and copy changed atomically");

  const duplicate = await accounts.librarian.rpc("create_book_loan", { p_student_id: borrowedStudentId, p_copy_id: created.copyIds[1], p_due_at: dueAt, p_reservation_id: approvedId });
  assert.ok(duplicate.error, "A fulfilled reservation cannot create a duplicate loan.");
  const directInsert = await accounts.librarian.from("borrowings").insert({ student_id: borrowedStudentId, copy_id: created.copyIds[1], borrowed_by: (await accounts.librarian.auth.getUser()).data.user.id, due_at: dueAt });
  assert.ok(directInsert.error, "Staff cannot bypass the protected loan operation with a direct insert.");
  const ownerRows = await accounts.student.from("borrowings").select("id").eq("id", loanId);
  const otherRows = await accounts.otherStudent.from("borrowings").select("id").eq("id", loanId);
  assert.equal(ownerRows.error, null);
  assert.equal(ownerRows.data.length, 1);
  assert.equal(otherRows.error, null);
  assert.equal(otherRows.data.length, 0, "A different student cannot read the borrowing record.");
  const studentUpdate = await accounts.student.from("borrowings").update({ due_at: new Date(Date.now() + 5 * 86400000).toISOString() }).eq("id", loanId);
  assert.ok(studentUpdate.error, "Student cannot modify transaction deadlines.");
  const studentReturn = await accounts.student.rpc("return_book_loan", { p_borrowing_id: loanId });
  assert.equal(studentReturn.error?.code, "42501");
  pass("duplicate and direct-write attempts denied; loan reads are owner-only and students cannot alter or return loans");

  const raceReservation = await request(created.copyIds[2]);
  assert.equal((await accounts.librarian.rpc("review_book_reservation", { p_reservation_id: raceReservation, p_decision: "approved" })).error, null);
  const raceDue = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const race = await Promise.all([
    accounts.librarian.rpc("create_book_loan", { p_student_id: borrowedStudentId, p_copy_id: created.copyIds[2], p_due_at: raceDue, p_reservation_id: raceReservation }),
    accounts.administrator.rpc("create_book_loan", { p_student_id: borrowedStudentId, p_copy_id: created.copyIds[2], p_due_at: raceDue, p_reservation_id: raceReservation }),
  ]);
  assert.equal(race.filter((result) => !result.error).length, 1, "Exactly one separate staff client must record a pickup.");
  assert.equal(race.filter((result) => result.error).length, 1);
  const raceLoanId = race.find((result) => !result.error).data;
  created.borrowingIds.push(raceLoanId);
  const { data: raceRows } = await accounts.librarian.from("borrowings").select("id").eq("reservation_id", raceReservation);
  assert.equal(raceRows.length, 1);
  pass("separate librarian and administrator clients raced for one approved pickup; exactly one loan was recorded");

  const unauthorizedReturn = await accounts.student.rpc("return_book_loan", { p_borrowing_id: loanId });
  assert.equal(unauthorizedReturn.error?.code, "42501");
  const returned = await accounts.librarian.rpc("return_book_loan", { p_borrowing_id: loanId });
  assert.equal(returned.error, null);
  const duplicateReturn = await accounts.librarian.rpc("return_book_loan", { p_borrowing_id: loanId });
  assert.equal(duplicateReturn.error?.code, "23514");
  const { data: returnedRow } = await accounts.librarian.from("borrowings").select("returned_at,returned_by").eq("id", loanId).single();
  const { data: restoredCopy } = await accounts.librarian.from("book_copies").select("status").eq("id", created.copyIds[1]).single();
  assert.ok(returnedRow.returned_at);
  assert.equal(returnedRow.returned_by, (await accounts.librarian.auth.getUser()).data.user.id);
  assert.equal(restoredCopy.status, "available");
  const { data: stillHistoric } = await accounts.student.from("borrowings").select("id,returned_at").eq("id", loanId).single();
  assert.ok(stillHistoric.returned_at, "Return must preserve the loan in student history.");
  pass("authorized return records the timestamp, restores copy availability, preserves history, and rejects duplicate return");
} finally {
  if (created.borrowingIds.length) await cleanup.from("borrowings").delete().in("id", created.borrowingIds);
  if (created.reservationIds.length) await cleanup.from("reservations").delete().in("id", created.reservationIds);
  if (created.copyIds.length) await cleanup.from("book_copies").delete().in("id", created.copyIds);
  if (created.bookId) await cleanup.from("books").delete().eq("id", created.bookId);
  for (const account of Object.values(accounts)) await account.auth.signOut();
  if (temporaryStudentId) {
    await cleanup.auth.admin.deleteUser(temporaryStudentId);
    const { data } = await cleanup.auth.admin.getUserById(temporaryStudentId);
    assert.equal(data.user, null, "Disposable synthetic student account must be deleted.");
  }
  if (created.borrowingIds.length) {
    const { data } = await cleanup.from("borrowings").select("id").in("id", created.borrowingIds);
    assert.equal(data?.length ?? 0, 0, "Only test-owned loan rows must be removed.");
  }
  if (created.reservationIds.length) {
    const { data } = await cleanup.from("reservations").select("id").in("id", created.reservationIds);
    assert.equal(data?.length ?? 0, 0, "Only test-owned reservation rows must be removed.");
  }
}

process.stdout.write("\nHosted borrowing and return access/concurrency checks passed. Only exact test-owned synthetic records were removed; credentials were not printed.\n");
