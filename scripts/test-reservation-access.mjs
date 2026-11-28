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
const accountValues = {
  student: [process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  secondStudent: null,
  librarian: [process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
  administrator: [process.env.PHASE5_ADMIN_EMAIL, process.env.PHASE5_ADMIN_PASSWORD],
};
assert.ok(url && key && cleanupKey && [accountValues.student, accountValues.librarian, accountValues.administrator].flat().every(Boolean), "Configure existing synthetic test accounts and the server-only cleanup key in ignored .env.local.");
assert.ok([accountValues.student[0], accountValues.librarian[0], accountValues.administrator[0]].every((email) => email.endsWith("@example.test")), "Only reserved synthetic accounts may be used.");

function makeClient(apiKey = key) {
  return createClient(url, apiKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
}
const accounts = Object.fromEntries(Object.entries(accountValues).map(([name]) => [name, makeClient()]));
const cleanup = makeClient(cleanupKey);
const created = { bookId: null, copyIds: [], reservationIds: [] };
let temporaryStudentId = null;
const tag = crypto.randomUUID();
const title = `SYNTHETIC Phase 8 Reservation ${tag}`;
function pass(message) { process.stdout.write(`PASS ${message}\n`); }

try {
  const temporaryEmail = `phase8-${crypto.randomUUID()}@example.test`;
  const temporaryPassword = randomBytes(32).toString("base64url");
  const { data: createdUser, error: createUserError } = await cleanup.auth.admin.createUser({ email: temporaryEmail, password: temporaryPassword, email_confirm: true, user_metadata: { display_name: "Synthetic Phase 8 Student" } });
  assert.equal(createUserError, null, "Temporary synthetic student account could not be created.");
  temporaryStudentId = createdUser.user.id;
  accountValues.secondStudent = [temporaryEmail, temporaryPassword];
  for (const [role, client] of Object.entries(accounts)) {
    const [email, password] = accountValues[role];
    const { error } = await client.auth.signInWithPassword({ email, password });
    assert.equal(error, null, `${role} synthetic sign-in failed.`);
    const { data: { user } } = await client.auth.getUser();
    assert.ok(user);
    const { data: profile, error: profileError } = await client.from("users").select("role").eq("id", user.id).single();
    assert.equal(profileError, null);
    assert.equal(profile.role, role === "secondStudent" ? "student" : role);
  }
  pass("synthetic student, librarian, and administrator roles authenticated; concurrent calls use separate student clients");

  const { data: book, error: bookError } = await accounts.librarian.from("books").insert({ title, author: "Synthetic Reservation Author", category: "Synthetic Testing" }).select("id").single();
  assert.equal(bookError, null);
  created.bookId = book.id;
  for (let index = 0; index < 4; index++) {
    const { data: copy, error } = await accounts.librarian.from("book_copies").insert({ book_id: book.id, copy_code: `SYNTH-RES-${tag.slice(0, 8)}-${index}` }).select("id").single();
    assert.equal(error, null);
    created.copyIds.push(copy.id);
  }

  const unavailable = await accounts.librarian.rpc("set_book_copy_unavailable", { p_copy_id: created.copyIds[0], p_unavailable: true });
  assert.equal(unavailable.error, null);
  const unavailableRequest = await accounts.student.rpc("request_book_reservation", { p_copy_id: created.copyIds[0] });
  assert.ok(unavailableRequest.error, "Unavailable copy request must fail.");
  const restored = await accounts.librarian.rpc("set_book_copy_unavailable", { p_copy_id: created.copyIds[0], p_unavailable: false });
  assert.equal(restored.error, null);
  pass("unavailable copy is rejected; librarian can restore availability");

  const race = await Promise.all([
    accounts.student.rpc("request_book_reservation", { p_copy_id: created.copyIds[0] }),
    accounts.secondStudent.rpc("request_book_reservation", { p_copy_id: created.copyIds[0] }),
  ]);
  assert.equal(race.filter((result) => result.error === null).length, 1, "Exactly one separate client can claim one physical copy.");
  assert.equal(race.filter((result) => result.error !== null).length, 1);
  const winningIndex = race.findIndex((result) => result.error === null);
  const winningClient = winningIndex === 0 ? accounts.student : accounts.secondStudent;
  const losingClient = winningIndex === 0 ? accounts.secondStudent : accounts.student;
  const firstReservationId = race[winningIndex].data;
  created.reservationIds.push(firstReservationId);
  const loserRetry = await losingClient.rpc("request_book_reservation", { p_copy_id: created.copyIds[0] });
  assert.ok(loserRetry.error, "A later duplicate attempt must fail.");
  const { data: winnerRows, error: winnerRowsError } = await winningClient.from("reservations").select("id,status").eq("id", firstReservationId);
  assert.equal(winnerRowsError, null);
  assert.equal(winnerRows.length, 1);
  const { data: hiddenRows, error: hiddenError } = await losingClient.from("reservations").select("id").eq("id", firstReservationId);
  assert.equal(hiddenError, null);
  assert.equal(hiddenRows.length, 0, "Other student's reservation must be hidden by RLS.");
  const { data: copyAfterRace } = await accounts.librarian.from("book_copies").select("status").eq("id", created.copyIds[0]).single();
  assert.equal(copyAfterRace.status, "reserved");
  pass("two independent student clients raced for one copy: one request succeeded, one was rejected, and RLS hid the winner from the other student");

  const deniedReview = await winningClient.rpc("review_book_reservation", { p_reservation_id: firstReservationId, p_decision: "approved" });
  assert.ok(deniedReview.error, "Student approval attempt must fail.");
  const cancelRequested = await winningClient.rpc("cancel_book_reservation", { p_reservation_id: firstReservationId });
  assert.equal(cancelRequested.error, null);
  const cancelAgain = await winningClient.rpc("cancel_book_reservation", { p_reservation_id: firstReservationId });
  assert.ok(cancelAgain.error, "Invalid terminal-status cancellation must fail.");
  const { data: cancelledState } = await accounts.librarian.from("reservations").select("status").eq("id", firstReservationId).single();
  assert.equal(cancelledState.status, "cancelled");
  const { data: availableAgain } = await accounts.librarian.from("book_copies").select("status").eq("id", created.copyIds[0]).single();
  assert.equal(availableAgain.status, "available");
  pass("student approval is denied; own requested reservation can be cancelled once, restoring the copy");

  const { data: approvedId, error: approvedRequestError } = await accounts.student.rpc("request_book_reservation", { p_copy_id: created.copyIds[1] });
  assert.equal(approvedRequestError, null);
  created.reservationIds.push(approvedId);
  const librarianCannotSeePersonalFields = await accounts.librarian.from("reservations").select("id,student_id,status").eq("id", approvedId).single();
  assert.equal(librarianCannotSeePersonalFields.error, null);
  const approve = await accounts.librarian.rpc("review_book_reservation", { p_reservation_id: approvedId, p_decision: "approved" });
  assert.equal(approve.error, null);
  const { data: approvedState } = await accounts.librarian.from("reservations").select("status").eq("id", approvedId).single();
  const { data: approvedCopy } = await accounts.librarian.from("book_copies").select("status").eq("id", created.copyIds[1]).single();
  assert.equal(approvedState.status, "approved");
  assert.equal(approvedCopy.status, "reserved", "Approved request remains reserved for the later pickup workflow.");
  const approvedOwner = await accounts.student.rpc("cancel_book_reservation", { p_reservation_id: approvedId });
  assert.equal(approvedOwner.error, null);
  const { data: approvedCopyReleased } = await accounts.librarian.from("book_copies").select("status").eq("id", created.copyIds[1]).single();
  assert.equal(approvedCopyReleased.status, "available");
  pass("librarian approval works; approved request remains reserved until student cancellation; cancellation releases the copy");

  const { data: declinedId, error: declinedRequestError } = await accounts.secondStudent.rpc("request_book_reservation", { p_copy_id: created.copyIds[2] });
  assert.equal(declinedRequestError, null);
  created.reservationIds.push(declinedId);
  const decline = await accounts.librarian.rpc("review_book_reservation", { p_reservation_id: declinedId, p_decision: "declined" });
  assert.equal(decline.error, null);
  const invalidTransition = await accounts.librarian.rpc("review_book_reservation", { p_reservation_id: declinedId, p_decision: "approved" });
  assert.ok(invalidTransition.error, "Declined reservation cannot be approved later.");
  const { data: declinedCopy } = await accounts.librarian.from("book_copies").select("status").eq("id", created.copyIds[2]).single();
  assert.equal(declinedCopy.status, "available");
  pass("librarian rejection releases the copy and later invalid review transition is denied");

  const { error: staffPrivilegeAttempt } = await accounts.librarian.from("reservations").insert({ student_id: (await accounts.student.auth.getUser()).data.user.id, copy_id: created.copyIds[3] }).select("id");
  assert.ok(staffPrivilegeAttempt, "Librarians cannot insert reservations directly.");
  const staffCannotReserve = await accounts.librarian.rpc("request_book_reservation", { p_copy_id: created.copyIds[3] });
  assert.ok(staffCannotReserve.error, "Librarians cannot create student reservations.");
  const { data: heldForPickupId, error: heldRequestError } = await accounts.student.rpc("request_book_reservation", { p_copy_id: created.copyIds[3] });
  assert.equal(heldRequestError, null);
  created.reservationIds.push(heldForPickupId);
  assert.equal((await accounts.librarian.rpc("review_book_reservation", { p_reservation_id: heldForPickupId, p_decision: "approved" })).error, null);
  const { data: readyState } = await accounts.librarian.from("reservations").select("status").eq("id", heldForPickupId).single();
  assert.equal(readyState.status, "approved");
  pass("staff cannot create requests directly; approved reservation stays ready for future pickup");
} finally {
  if (created.reservationIds.length) await cleanup.from("reservations").delete().in("id", created.reservationIds);
  if (created.copyIds.length) await cleanup.from("book_copies").delete().in("id", created.copyIds);
  if (created.bookId) await cleanup.from("books").delete().eq("id", created.bookId);
  for (const client of Object.values(accounts)) await client.auth.signOut();
  if (temporaryStudentId) {
    await cleanup.auth.admin.deleteUser(temporaryStudentId);
    const { data: deletedUser } = await cleanup.auth.admin.getUserById(temporaryStudentId);
    assert.equal(deletedUser.user, null, "Temporary synthetic Auth account must be removed.");
  }
  const leftover = created.reservationIds.length ? await cleanup.from("reservations").select("id").in("id", created.reservationIds) : { data: [] };
  assert.equal(leftover.data?.length ?? 0, 0, "Test-created reservations must be removed after the run.");
}

process.stdout.write("\nHosted reservation access and concurrency checks passed. Test-owned synthetic rows were removed; no credentials or tokens were printed.\n");
