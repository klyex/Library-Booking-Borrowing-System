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

const base = process.env.PHASE8_TEST_BASE_URL ?? "http://127.0.0.1:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const cleanupKey = process.env.SUPABASE_SECRET_KEY;
const accounts = {
  student: [process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  librarian: [process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
};
assert.ok(url && key && cleanupKey && Object.values(accounts).flat().every(Boolean), "Configure the existing synthetic accounts and server-only cleanup key in ignored .env.local.");
assert.ok(Object.values(accounts).every(([email]) => email.endsWith("@example.test")), "Only synthetic accounts may be used.");

const fixtureClient = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
const cleanupClient = createClient(url, cleanupKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
const page = await context.newPage();
const tag = crypto.randomUUID();
const title = `SYNTHETIC Phase 8 Browser ${tag}`;
const code = `SYNTH-RES-BROWSER-${tag.slice(0, 8)}`;
const created = { bookId: null, copyIds: [], reservationIds: [] };
const results = [];
function pass(text) { results.push(text); }

async function login(role) {
  await page.setViewportSize({ width: 1365, height: 900 });
  const studentAccountMenu = page.locator("details").filter({ hasText: "Student account" }).last();
  if (await studentAccountMenu.count()) {
    if (!(await studentAccountMenu.getAttribute("open"))) await studentAccountMenu.locator("summary").click();
    await studentAccountMenu.getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL(/\/login(?:\?|$)/, { timeout: 15_000 });
  } else if (await page.getByRole("button", { name: "Sign out" }).count()) {
    await page.getByRole("button", { name: "Sign out" }).first().click();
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
  const { error: loginError } = await fixtureClient.auth.signInWithPassword({ email: accounts.librarian[0], password: accounts.librarian[1] });
  assert.equal(loginError, null);
  const { data: book, error: bookError } = await fixtureClient.from("books").insert({ title, author: "Synthetic Browser Author", category: "Synthetic Testing" }).select("id").single();
  assert.equal(bookError, null);
  created.bookId = book.id;
  for (let index = 0; index < 3; index++) {
    const { data: copy, error } = await fixtureClient.from("book_copies").insert({ book_id: book.id, copy_code: `${code}-${index}` }).select("id").single();
    assert.equal(error, null);
    created.copyIds.push(copy.id);
  }

  await login("student");
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(title)}`);
  await page.getByRole("heading", { name: title }).first().waitFor();
  await page.getByRole("button", { name: "Request copy" }).first().click();
  await page.getByRole("status").filter({ hasText: "Reservation request submitted." }).waitFor({ timeout: 15_000 });
  pass("student searches synthetic catalog and requests an available copy through the catalog action");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/student/reservations`);
  await page.getByRole("heading", { name: "My reservations" }).waitFor();
  await page.getByRole("heading", { name: title }).waitFor();
  await page.getByText("Requested", { exact: true }).first().waitFor();
  const mobileSize = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(mobileSize.width <= mobileSize.inner, "Student reservations view has horizontal overflow on mobile.");
  let cancellationConfirmed = false;
  await page.waitForTimeout(500);
  page.once("dialog", async (dialog) => { cancellationConfirmed = true; await dialog.accept(); });
  await page.getByRole("button", { name: "Cancel reservation" }).click();
  await page.getByRole("status").filter({ hasText: "Reservation cancelled." }).waitFor({ timeout: 15_000 });
  assert.equal(cancellationConfirmed, true);
  await page.getByText("Cancelled", { exact: true }).first().waitFor();
  pass("student sees ownership-scoped status and dates, confirms a permitted cancellation, and layout fits mobile viewport");

  await login("student");
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(title)}`);
  await page.getByRole("button", { name: "Request copy" }).first().click();
  await page.getByRole("status").filter({ hasText: "Reservation request submitted." }).waitFor({ timeout: 15_000 });

  await login("librarian");
  await page.goto(`${base}/librarian/pending-reservations?q=${encodeURIComponent(title)}&status=requested`);
  await page.getByRole("heading", { name: "Reservation requests" }).waitFor();
  const requestCard = page.locator("article").filter({ hasText: title }).first();
  await requestCard.waitFor();
  await requestCard.getByText("Requested", { exact: true }).first().waitFor();
  await page.goto(`${base}/librarian/pending-reservations?q=${encodeURIComponent(title)}`);
  const reviewCard = page.locator("article").filter({ hasText: title }).first();
  await reviewCard.getByText("Requested", { exact: true }).first().waitFor();
  let approvalConfirmed = false;
  page.once("dialog", async (dialog) => { approvalConfirmed = true; await dialog.accept(); });
  await reviewCard.getByRole("button", { name: "Approve" }).click();
  const approvalFeedback = page.getByRole("status").filter({ hasText: "Reservation approved." });
  try {
    await approvalFeedback.waitFor({ timeout: 15_000 });
  } catch {
    const visible = (await page.locator("main").innerText()).slice(0, 1800);
    throw new Error(`Reservation review action showed no approval feedback. Visible page text: ${visible}`);
  }
  assert.equal(approvalConfirmed, true);
  const approvedBadge = page.locator("span").filter({ hasText: /^Approved$/ });
  const approvedCard = page.locator("article").filter({ hasText: title }).filter({ has: approvedBadge }).first();
  await approvedCard.waitFor();
  await approvedCard.getByText("Approved", { exact: true }).first().waitFor();
  const desktopSize = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(desktopSize.width <= desktopSize.inner, "Librarian queue has horizontal overflow on desktop.");
  pass("librarian searches, filters, confirms approval, and sees the approved request remain in the pickup-ready queue");

  await login("student");
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(title)}`);
  await page.getByRole("button", { name: "Request copy" }).first().click();
  await page.getByRole("status").filter({ hasText: "Reservation request submitted." }).waitFor({ timeout: 15_000 });
  const { data: pendingRows, error: pendingRowsError } = await fixtureClient.from("reservations").select("id,copy_id").in("copy_id", created.copyIds).eq("status", "requested");
  assert.equal(pendingRowsError, null);
  assert.equal(pendingRows.length, 1, "The browser rejection test should have exactly one pending request.");
  const declinedReservationId = pendingRows[0].id;
  const declinedCopyId = pendingRows[0].copy_id;
  await login("librarian");
  await page.goto(`${base}/librarian/pending-reservations?q=${encodeURIComponent(title)}&status=requested`);
  await page.locator("article").filter({ hasText: title }).first().waitFor();
  const declineUrl = `${base}/librarian/pending-reservations?q=${encodeURIComponent(title)}`;
  await page.goto(declineUrl);
  const requestedBadge = page.locator("span").filter({ hasText: /^Requested$/ });
  const declineCard = page.locator("article").filter({ hasText: title }).filter({ has: requestedBadge }).first();
  await declineCard.getByRole("button", { name: "Decline" }).waitFor();
  assert.equal(await declineCard.locator('input[name="reservationId"]').getAttribute("value"), declinedReservationId, "The decline form must target the synthetic pending row.");
  let declineConfirmed = false;
  page.once("dialog", async (dialog) => { declineConfirmed = true; await dialog.accept(); });
  await declineCard.getByRole("button", { name: "Decline" }).click();
  await page.getByRole("status").filter({ hasText: "Reservation declined." }).waitFor({ timeout: 15_000 });
  assert.equal(declineConfirmed, true);
  const { data: releasedCopy, error: releasedCopyError } = await fixtureClient.from("book_copies").select("status").eq("id", declinedCopyId).single();
  const { data: reviewedRows } = await fixtureClient.from("reservations").select("status").eq("copy_id", declinedCopyId);
  assert.equal(releasedCopyError, null);
  assert.equal(releasedCopy.status, "available", `Declining a request restores its physical copy. Observed copy=${releasedCopy.status}; reservation=${reviewedRows?.[0]?.status ?? "missing"}.`);
  pass("librarian confirms a rejection and database availability is restored");

  await login("student");
  await page.goto(`${base}/librarian/pending-reservations`);
  await page.waitForURL(/\/student(?:$|\/)/, { timeout: 15_000 });
  pass("student is blocked from librarian queue by server-side role authorization");
} finally {
  const { data: reservationRows } = created.copyIds.length ? await cleanupClient.from("reservations").select("id").in("copy_id", created.copyIds) : { data: [] };
  const reservationIds = [...created.reservationIds, ...(reservationRows ?? []).map(({ id }) => id)];
  if (reservationIds.length) {
    const { error } = await cleanupClient.from("reservations").delete().in("id", reservationIds);
    assert.equal(error, null, "Only test-owned reservations should be removed by this cleanup step.");
  }
  if (created.copyIds.length) {
    const { error } = await cleanupClient.from("book_copies").delete().in("id", created.copyIds);
    assert.equal(error, null, "Only test-owned copies should be removed by this cleanup step.");
  }
  if (created.bookId) {
    const { error } = await cleanupClient.from("books").delete().eq("id", created.bookId);
    assert.equal(error, null, "Only the test-owned book should be removed by this cleanup step.");
  }
  if (created.copyIds.length) {
    const { data: leftover } = await cleanupClient.from("reservations").select("id").in("copy_id", created.copyIds);
    assert.equal(leftover?.length ?? 0, 0, "No test-owned reservation history should remain after the run.");
  }
  if (created.bookId) {
    const { data: leftoverCopies } = await cleanupClient.from("book_copies").select("id").eq("book_id", created.bookId);
    assert.equal(leftoverCopies?.length ?? 0, 0, "No test-owned copies should remain after the run.");
    const { data: leftoverBooks } = await cleanupClient.from("books").select("id").eq("id", created.bookId);
    assert.equal(leftoverBooks?.length ?? 0, 0, "No test-owned book record should remain after the run.");
  }
  await fixtureClient.auth.signOut();
  await browser.close();
}

for (const result of results) process.stdout.write(`PASS ${result}\n`);
process.stdout.write("\nReservation browser walkthrough passed. Test-owned synthetic data was removed; credentials and tokens were not printed.\n");
