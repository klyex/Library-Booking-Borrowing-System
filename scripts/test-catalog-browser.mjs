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

const base = process.env.PHASE7_TEST_BASE_URL ?? "http://127.0.0.1:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const accounts = {
  student: [process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  librarian: [process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
  administrator: [process.env.PHASE5_ADMIN_EMAIL, process.env.PHASE5_ADMIN_PASSWORD],
};
assert.ok(url && key && Object.values(accounts).flat().every(Boolean), "Configure the existing synthetic test accounts in ignored .env.local.");
assert.ok(Object.values(accounts).every(([email]) => email.endsWith("@example.test")), "Only reserved synthetic accounts may be used.");

const browser = await chromium.launch({ headless: true, channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
const page = await context.newPage();
const cleanupClient = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
const tag = crypto.randomUUID().slice(0, 8);
const firstTitle = `SYNTHETIC Phase 7 Book ${tag}`;
const editedTitle = `SYNTHETIC Edited Book ${tag}`;
const archiveTitle = `SYNTHETIC Archive Test ${tag}`;
const author = `SYNTHETIC Author ${tag}`;
const copyCode = `SYNTH-${tag}-001`;
const newCopyCode = `SYNTH-${tag}-002`;
const archiveCode = `SYNTH-ARCHIVE-${tag}`;
const results = [];
function pass(text) { results.push(text); }
async function confirmDialog(label) { await page.getByRole("dialog").getByRole("button", { name: label }).click(); }

async function login(role) {
  const profileButton = page.getByRole("button", { name: /Account menu for/i });
  if (await profileButton.count()) {
    await profileButton.click();
    await page.getByRole("menu", { name: "Account menu" }).getByRole("menuitem", { name: "Sign out" }).click();
    await confirmDialog("Sign out");
    await page.waitForURL(/\/login(?:\?|$)/, { timeout: 15_000 });
  }
  const accountMenu = page.locator("details").filter({ hasText: /account/ }).last();
  if (await accountMenu.count()) {
    if (!(await accountMenu.getAttribute("open"))) await accountMenu.locator("summary").click();
    await accountMenu.getByRole("button", { name: "Sign out" }).click();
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

function bookEntryForm() {
  return page.locator('form:has(input[name="title"])').first();
}

function copyEntryForm() {
  return page.locator('form:has(input[name="copyCode"])').first();
}

function copyCardFor(code) {
  return page.locator("article").filter({ has: page.locator(`input[name="copyCode"][value="${code}"]`) }).first();
}

async function waitForStatus(text) {
  await page.getByRole("status").filter({ hasText: text }).waitFor({ timeout: 15_000 });
}

async function removeSynthetic(title) {
  const { data: books } = await cleanupClient.from("books").select("id").eq("title", title);
  for (const book of books ?? []) {
    const { data: copies } = await cleanupClient.from("book_copies").select("id").eq("book_id", book.id);
    for (const copy of copies ?? []) await cleanupClient.from("book_copies").delete().eq("id", copy.id);
    await cleanupClient.from("books").delete().eq("id", book.id);
  }
}

try {
  const [staffEmail, staffPassword] = accounts.librarian;
  const { error: cleanupLoginError } = await cleanupClient.auth.signInWithPassword({ email: staffEmail, password: staffPassword });
  assert.equal(cleanupLoginError, null, "Synthetic librarian cleanup session could not sign in.");

  await login("librarian");
  await page.goto(`${base}/librarian/inventory`);
  await page.getByRole("heading", { name: "Book inventory" }).waitFor();
  let bookForm = bookEntryForm();
  await bookForm.getByLabel("Title").fill("   ");
  await bookForm.getByLabel("Author").fill("   ");
  await bookForm.getByLabel(/Category/).fill("Synthetic Testing");
  await bookForm.getByRole("button", { name: "Add book" }).click();
  assert.equal(await bookForm.getByLabel("Title").evaluate((input) => input.validationMessage), "Please enter a title.");
  await bookForm.getByLabel("Title").fill(firstTitle);
  await bookForm.getByLabel("Author").fill(author);
  await bookForm.getByLabel(/Category/).fill("Synthetic Testing");
  await bookForm.getByRole("button", { name: "Add book" }).click();
  await waitForStatus("Book added to the inventory.");
  let bookCard = page.locator("article").filter({ hasText: firstTitle }).first();
  await bookCard.waitFor();
  pass("invalid whitespace is rejected; librarian creates and reads a synthetic catalog record");

  await bookCard.getByText("Edit catalog record").click();
  await bookCard.getByLabel("Title").fill(editedTitle);
  await bookCard.getByRole("button", { name: "Save changes" }).click();
  await waitForStatus("Book details updated.");
  pass("librarian edits book details");

  await page.goto(`${base}/librarian/physical-copies`);
  let copyForm = copyEntryForm();
  await copyForm.getByLabel("Book").selectOption({ label: `${editedTitle} — ${author}` });
  await copyForm.getByLabel(/Accession \/ copy identifier/).fill(copyCode);
  await copyForm.getByRole("button", { name: "Add copy" }).click();
  await waitForStatus("Physical copy added.");
  pass("librarian creates and reads an individually identified copy");

  copyForm = copyEntryForm();
  await copyForm.getByLabel("Book").selectOption({ label: `${editedTitle} — ${author}` });
  await copyForm.getByLabel(/Accession \/ copy identifier/).fill(copyCode);
  await copyForm.getByRole("button", { name: "Add copy" }).click();
  const duplicateAlert = page.getByRole("alert").filter({ hasText: "already in use" });
  await duplicateAlert.waitFor({ timeout: 15_000 });
  await duplicateAlert.getByRole("button", { name: "Dismiss message" }).click();
  await duplicateAlert.waitFor({ state: "hidden", timeout: 5_000 });
  pass("duplicate copy identifier receives clear validation feedback");

  let copyCard = copyCardFor(copyCode);
  await copyCard.locator('input[name="copyCode"]').fill(newCopyCode);
  await copyCard.getByRole("button", { name: "Save ID" }).click();
  await waitForStatus("Copy identifier updated.");
  await login("student");
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(editedTitle)}&category=Synthetic%20Testing`);
  await page.getByRole("heading", { name: editedTitle }).waitFor();
  await page.getByText("1 available copy").waitFor();
  await page.getByRole("link", { name: "View details" }).click();
  await page.getByRole("heading", { name: editedTitle }).waitFor();
  const detailCard = page.getByRole("article");
  await detailCard.getByText("Available copies", { exact: true }).waitFor();
  await detailCard.getByText("Total copies", { exact: true }).waitFor();
  assert.deepEqual(await detailCard.locator("dl dd").allTextContents(), ["1", "1"]);
  pass("student book details show available and total physical-copy counts");
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(author)}`);
  await page.getByRole("heading", { name: editedTitle }).waitFor();
  pass("student title and author searches show the actual single available copy");
  await login("librarian");
  await page.goto(`${base}/librarian/physical-copies`);
  copyCard = copyCardFor(newCopyCode);
  await copyCard.getByRole("button", { name: "Mark unavailable" }).click();
  await waitForStatus("Copy marked unavailable.");
  pass("librarian edits a unique copy identifier and protected availability status");

  await login("student");
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(editedTitle)}&category=Synthetic%20Testing&availability=unavailable`);
  await page.getByRole("heading", { name: editedTitle }).waitFor();
  await page.getByText("0 available copies").waitFor();
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(editedTitle)}&category=Synthetic%20Testing&availability=available`);
  await page.getByText("No books match these filters").waitFor();
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(editedTitle)}&category=Synthetic%20Testing&availability=unavailable`);
  await page.getByRole("link", { name: "View details" }).click();
  await page.getByRole("heading", { name: "Reservation request" }).waitFor();
  await page.getByText("No copies are currently available to request.").waitFor();
  pass("student search, category and availability filters, details, and unavailable-copy reservation guard work");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/student/catalog`);
  await page.getByRole("heading", { name: "Book catalog" }).waitFor();
  const mobileSize = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(mobileSize.width <= mobileSize.inner, "The mobile catalog has horizontal overflow.");
  await page.getByRole("button", { name: "Open student navigation" }).click();
  await page.getByTestId("student-mobile-drawer").getByRole("navigation", { name: "Student navigation" }).waitFor();
  await page.setViewportSize({ width: 1365, height: 900 });
  const desktopSize = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(desktopSize.width <= desktopSize.inner, "The desktop catalog has horizontal overflow.");
  pass("catalog layout and role navigation fit 390px mobile and desktop browser widths");

  await login("librarian");
  await page.goto(`${base}/librarian/physical-copies`);
  copyCard = copyCardFor(newCopyCode);
  await copyCard.getByRole("button", { name: "Restore availability" }).click();
  await waitForStatus("Copy restored to available.");
  await copyCard.getByRole("button", { name: "Delete copy" }).click();
  await confirmDialog("Delete copy");
  await copyCard.waitFor({ state: "detached", timeout: 15_000 });
  await page.goto(`${base}/librarian/inventory`);
  bookCard = page.locator("article").filter({ hasText: editedTitle }).first();
  await bookCard.getByRole("button", { name: "Delete empty book" }).click();
  await confirmDialog("Delete book");
  await bookCard.waitFor({ state: "detached", timeout: 15_000 });
  pass("librarian confirms and deletes an eligible copy and empty book");

  await page.goto(`${base}/librarian/inventory`);
  bookForm = bookEntryForm();
  await bookForm.getByLabel("Title").fill(archiveTitle);
  await bookForm.getByLabel("Author").fill(author);
  await bookForm.getByLabel(/Category/).fill("Synthetic Testing");
  await bookForm.getByRole("button", { name: "Add book" }).click();
  await waitForStatus("Book added to the inventory.");
  await page.goto(`${base}/librarian/physical-copies`);
  copyForm = copyEntryForm();
  await copyForm.getByLabel("Book").selectOption({ label: `${archiveTitle} — ${author}` });
  await copyForm.getByLabel(/Accession \/ copy identifier/).fill(archiveCode);
  await copyForm.getByRole("button", { name: "Add copy" }).click();
  await waitForStatus("Physical copy added.");
  await page.goto(`${base}/librarian/inventory`);
  bookCard = page.locator("article").filter({ hasText: archiveTitle }).first();
  await bookCard.getByRole("button", { name: "Archive book" }).click();
  await confirmDialog("Archive book");
  await bookCard.getByText("Archived", { exact: true }).waitFor({ timeout: 15_000 });
  await login("student");
  await page.goto(`${base}/student/catalog?q=${encodeURIComponent(archiveTitle)}`);
  await page.getByRole("heading", { name: "Book catalog" }).waitFor();
  assert.equal(await page.getByRole("heading", { name: archiveTitle }).count(), 0, "Archived books must not appear in the student catalog.");
  await login("librarian");
  await page.goto(`${base}/librarian/physical-copies`);
  await page.locator(`input[name="copyCode"][value="${archiveCode}"]`).waitFor();
  pass("archiving hides a book from students while retaining its physical-copy record");

  await login("student");
  await page.goto(`${base}/librarian/inventory`);
  await page.waitForURL(/\/student(?:$|\/)/);
  pass("student is redirected from librarian inventory");
  await login("administrator");
  await page.goto(`${base}/librarian/inventory`);
  await page.getByRole("heading", { name: "Book inventory" }).waitFor();
  pass("administrator can open staff inventory through server-side role authorization");
} finally {
  await removeSynthetic(firstTitle);
  await removeSynthetic(editedTitle);
  await removeSynthetic(archiveTitle);
  await cleanupClient.auth.signOut();
  await browser.close();
}

for (const result of results) process.stdout.write(`PASS ${result}\n`);
process.stdout.write("\nHeadless Chrome catalog walkthrough passed. Credentials were read from ignored .env.local and never printed. Synthetic test rows were cleaned up.\n");
