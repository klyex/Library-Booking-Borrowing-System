import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
  if (match && process.env[match[1]] === undefined) {
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[match[1]] = value;
  }
}

const base = process.env.PHASE9_TEST_BASE_URL ?? "http://127.0.0.1:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const cleanupKey = process.env.SUPABASE_SECRET_KEY;
const accounts = {
  student: [process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  librarian: [process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
  administrator: [process.env.PHASE5_ADMIN_EMAIL, process.env.PHASE5_ADMIN_PASSWORD],
};
assert.ok(url && key && cleanupKey && Object.values(accounts).flat().every(Boolean), "Configure existing synthetic accounts and server-only cleanup key in ignored .env.local.");
assert.ok(Object.values(accounts).every(([email]) => email.endsWith("@example.test")), "Only reserved synthetic accounts may be used.");

const fixtureClient = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
const studentClient = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
const cleanupClient = createClient(url, cleanupKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
const page = await context.newPage();
const tag = crypto.randomUUID();
const title = `SYNTHETIC Phase 9 Browser ${tag}`;
const copyCode = `SYNTH-P9-BROWSER-${tag.slice(0, 8)}`;
const created = { bookId: null, copyIds: [], reservationIds: [], borrowingIds: [] };
const results = [];
function pass(text) { results.push(text); }
async function confirmDialog(label) { await page.getByRole("dialog").getByRole("button", { name: label }).click(); }

async function login(role) {
  await page.setViewportSize({ width: 1365, height: 900 });
  const studentAccountMenu = page.locator("details").filter({ hasText: "Student account" }).last();
  if (await studentAccountMenu.count()) {
    if (!(await studentAccountMenu.getAttribute("open"))) await studentAccountMenu.locator("summary").click();
    await studentAccountMenu.getByRole("button", { name: "Sign out" }).click();
    await confirmDialog("Sign out");
    await page.waitForURL(/\/login(?:\?|$)/, { timeout: 15_000 });
  } else if (await page.getByRole("button", { name: "Sign out" }).count()) {
    await page.getByRole("button", { name: "Sign out" }).first().click();
    await confirmDialog("Sign out");
    await page.waitForURL(/\/login(?:\?|$)/, { timeout: 15_000 });
  }
  const [email, password] = accounts[role];
  await page.goto(`${base}/login`);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(new RegExp(`/${role}(?:/|$)`), { timeout: 20_000 });
}

try {
  const { error: fixtureLoginError } = await fixtureClient.auth.signInWithPassword({ email: accounts.librarian[0], password: accounts.librarian[1] });
  assert.equal(fixtureLoginError, null);
  const { error: studentLoginError } = await studentClient.auth.signInWithPassword({ email: accounts.student[0], password: accounts.student[1] });
  assert.equal(studentLoginError, null);
  const { data: studentAuth } = await studentClient.auth.getUser();
  const studentId = studentAuth.user.id;
  const { data: book, error: bookError } = await fixtureClient.from("books").insert({ title, author: "Synthetic Browser Author", category: "Synthetic Testing" }).select("id").single();
  assert.equal(bookError, null);
  created.bookId = book.id;
  const { data: copy, error: copyError } = await fixtureClient.from("book_copies").insert({ book_id: book.id, copy_code: copyCode }).select("id").single();
  assert.equal(copyError, null);
  created.copyIds.push(copy.id);
  const { data: studentCopy, error: studentCopyError } = await studentClient.from("book_copies").select("id,status,books!inner(id,is_active)").eq("id", copy.id).single();
  assert.equal(studentCopyError, null, `Student must be able to read the active copy; received ${studentCopyError?.message ?? "no row"}.`);
  assert.equal(studentCopy.status, "available");

  await login("student");
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(title)}`);
  await page.getByRole("heading", { name: title }).first().waitFor();
  await page.getByRole("button", { name: "Request copy" }).first().click();
  await confirmDialog("Confirm request");
  const reservationSuccess = page.getByRole("status").filter({ hasText: "Reservation request submitted." });
  await page.waitForTimeout(1500);
  const { data: requestRows, error: requestReadError } = await fixtureClient.from("reservations").select("id,status").eq("copy_id", copy.id);
  assert.equal(requestReadError, null);
  assert.equal(requestRows.length, 1, "The student catalog action should create exactly one reservation.");
  created.reservationIds.push(requestRows[0].id);
  try {
    await reservationSuccess.waitFor({ timeout: 15_000 });
  } catch {
    const feedback = await page.getByRole("alert").allTextContents();
    const pageText = (await page.locator("body").innerText()).replace(/\s+/g, " ").slice(-1200);
    throw new Error(`Student reservation submission did not succeed. UI feedback: ${feedback.join(" | ") || "none displayed"}. Page: ${pageText}`);
  }
  pass("student submitted a reservation through the catalog");

  await login("librarian");
  await page.goto(`${base}/librarian/pending-reservations?q=${encodeURIComponent(title)}&status=requested`);
  const requestCard = page.locator("article").filter({ hasText: title }).first();
  await requestCard.waitFor();
  await requestCard.getByRole("button", { name: "Approve" }).click();
  await confirmDialog("Approve reservation");
  await page.getByRole("status").filter({ hasText: "Reservation approved." }).waitFor({ timeout: 15_000 });
  pass("librarian approved the requested reservation with confirmation");

  await page.goto(`${base}/librarian/borrowing-transactions`);
  await page.getByRole("heading", { name: "Borrowing transactions" }).waitFor();
  const pickupCard = page.locator("article").filter({ hasText: title }).first();
  await pickupCard.getByText("Approved · pickup ready", { exact: true }).waitFor();
  const deadline = await page.evaluate(() => {
    const date = new Date(Date.now() + 20_000);
    date.setMilliseconds(0);
    const pad = (value) => String(value).padStart(2, "0");
    const local = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    return { local, utc: date.toISOString() };
  });
  await pickupCard.getByLabel("Return deadline (local time on this device)").fill(deadline.local);
  const desktop = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(desktop.width <= desktop.inner, "Librarian transaction page overflows desktop viewport.");
  await pickupCard.getByRole("button", { name: "Record borrowing" }).click();
  await confirmDialog("Record borrowing");
  const borrowingSuccess = page.getByRole("status").filter({ hasText: "Borrowing recorded." });
  try {
    await borrowingSuccess.waitFor({ timeout: 15_000 });
  } catch {
    const feedback = await page.getByRole("alert").allTextContents();
    throw new Error(`Borrowing action did not show success. UI feedback: ${feedback.join(" | ") || "none displayed"}`);
  }
  const { data: loanRows, error: loanError } = await fixtureClient.from("borrowings").select("id,student_id,copy_id,reservation_id,borrowed_at,due_at,returned_at").eq("copy_id", copy.id);
  assert.equal(loanError, null);
  assert.equal(loanRows.length, 1, "The pickup should produce exactly one borrowing record.");
  const loan = loanRows[0];
  created.borrowingIds.push(loan.id);
  assert.equal(loan.reservation_id, created.reservationIds[0]);
  assert.equal(loan.student_id, studentId);
  assert.ok(Math.abs(new Date(loan.due_at).getTime() - new Date(deadline.utc).getTime()) < 1000, "Local deadline should be stored as the matching UTC instant.");
  assert.equal(loan.returned_at, null);
  const { data: copyState } = await fixtureClient.from("book_copies").select("status").eq("id", copy.id).single();
  const { data: reservationState } = await fixtureClient.from("reservations").select("status").eq("id", created.reservationIds[0]).single();
  assert.equal(copyState.status, "on_loan");
  assert.equal(reservationState.status, "fulfilled");
  pass("staff recorded the pickup; due timestamp converted to UTC and copy/reservation states changed");

  await login("student");
  await page.goto(`${base}/student/active-borrowings`);
  await page.getByRole("heading", { name: "Active borrowings" }).waitFor();
  await page.getByRole("heading", { name: title }).waitFor();
  assert.match(await page.locator("dl").filter({ hasText: "Return deadline" }).first().innerText(), /UTC/);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(mobile.width <= mobile.inner, "Student active borrowing page overflows mobile viewport.");
  await page.goto(`${base}/student/due-dates`);
  await page.getByRole("heading", { name: "Due dates" }).waitFor();
  await page.getByRole("heading", { name: title }).waitFor();
  await page.goto(`${base}/student/borrowing-history`);
  await page.getByRole("heading", { name: "Borrowing history" }).waitFor();
  assert.equal(await page.getByRole("heading", { name: title }).count(), 0, "An active loan must not appear as a completed return.");
  await page.goto(`${base}/librarian/return-transactions`);
  await page.waitForURL(/\/student(?:\/|$)/, { timeout: 15_000 });
  pass("student sees own active loan and due date on mobile; completed-history and role boundaries are correct");

  const dueTime = new Date(loan.due_at).getTime();
  const delay = Math.max(0, dueTime - Date.now() + 800);
  if (delay) await page.waitForTimeout(delay);
  assert.ok(Date.now() > dueTime, "The browser test must wait until the recorded deadline has passed.");
  await page.goto(`${base}/librarian/overdue-books`);
  await page.waitForURL(/\/student(?:\/|$)/, { timeout: 15_000 });
  await login("librarian");
  await page.goto(`${base}/librarian/overdue-books`);
  await page.getByRole("heading", { name: "Overdue books" }).waitFor();
  const overdueCard = page.locator("article").filter({ hasText: title });
  await overdueCard.waitFor();
  assert.match(await overdueCard.innerText(), /Due:/);
  pass("overdue page identifies the active synthetic loan after its recorded UTC deadline");

  await page.goto(`${base}/librarian/return-transactions`);
  const returnCard = page.locator("article").filter({ hasText: title }).first();
  await returnCard.waitFor();
  await returnCard.getByRole("button", { name: "Record return" }).click();
  await confirmDialog("Record return");
  await page.getByRole("status").filter({ hasText: "Return recorded." }).waitFor({ timeout: 15_000 });
  const { data: returnedRows } = await fixtureClient.from("borrowings").select("id,returned_at").eq("id", loan.id).single();
  assert.ok(returnedRows.returned_at);
  const { data: restored } = await fixtureClient.from("book_copies").select("status").eq("id", copy.id).single();
  assert.equal(restored.status, "available");
  await page.goto(`${base}/librarian/borrowing-transactions?status=returned&q=${encodeURIComponent(title)}`);
  const completedCard = page.locator("article").filter({ hasText: title }).first();
  await completedCard.waitFor();
  await completedCard.getByText("Returned", { exact: true }).waitFor();
  pass("librarian confirmed one return; database restored the copy and retained returned history");

  await login("student");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/student/borrowing-history`);
  await page.getByRole("heading", { name: title }).waitFor();
  const historySize = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(historySize.width <= historySize.inner, "Student return history overflows mobile viewport.");
  pass("student sees the completed return in own history at mobile width");

  await page.setViewportSize({ width: 1365, height: 900 });
  await login("administrator");
  await page.goto(`${base}/administrator/reports?status=returned&q=${encodeURIComponent(title)}`);
  await page.getByRole("heading", { name: "System reports" }).waitFor();
  const adminReportRow = page.getByRole("row").filter({ hasText: title }).first();
  await adminReportRow.waitFor();
  await adminReportRow.getByText("Returned", { exact: true }).waitFor();
  pass("administrator can verify the same synthetic borrowing/return record in the filtered report");
} finally {
  if (!created.borrowingIds.length && created.copyIds.length) {
    const { data } = await cleanupClient.from("borrowings").select("id").in("copy_id", created.copyIds);
    created.borrowingIds.push(...(data ?? []).map(({ id }) => id));
  }
  if (created.borrowingIds.length) await cleanupClient.from("borrowings").delete().in("id", created.borrowingIds);
  if (!created.reservationIds.length && created.copyIds.length) {
    const { data } = await cleanupClient.from("reservations").select("id").in("copy_id", created.copyIds);
    created.reservationIds.push(...(data ?? []).map(({ id }) => id));
  }
  if (created.reservationIds.length) await cleanupClient.from("reservations").delete().in("id", created.reservationIds);
  if (created.copyIds.length) await cleanupClient.from("book_copies").delete().in("id", created.copyIds);
  if (created.bookId) await cleanupClient.from("books").delete().eq("id", created.bookId);
  await fixtureClient.auth.signOut();
  await studentClient.auth.signOut();
  await browser.close();
  if (created.borrowingIds.length) {
    const { data } = await cleanupClient.from("borrowings").select("id").in("id", created.borrowingIds);
    assert.equal(data?.length ?? 0, 0, "Only exact browser test loans must be removed.");
  }
}

for (const result of results) process.stdout.write(`PASS ${result}\n`);
process.stdout.write("\nBorrowing browser workflow passed. Exact test-created synthetic records were removed; credentials were not printed.\n");
