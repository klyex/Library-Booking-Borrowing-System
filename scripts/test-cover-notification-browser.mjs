import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
  if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^("|')(.*)\1$/, "$2");
}

const base = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3000";
const account = { email: process.env.PHASE5_LIBRARIAN_EMAIL, password: process.env.PHASE5_LIBRARIAN_PASSWORD };
assert.ok(account.email && account.password && account.email.endsWith("@example.test"), "Use the reserved synthetic librarian account.");
mkdirSync("tmp/book-cover-notification-refinement", { recursive: true });
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const title = `SYNTHETIC Cover notification ${Date.now()}`;
let created = false;

async function signIn(page) {
  await page.goto(`${base}/login`, { waitUntil: "networkidle" });
  await page.locator("#email").fill(account.email);
  await page.locator("#password").fill(account.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/librarian(?:\/|$)/, { timeout: 20_000 });
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktop.newPage();
  await signIn(page);
  await page.goto(`${base}/librarian/inventory`, { waitUntil: "networkidle" });
  let form = page.locator('form:has(input[name="title"])').first();
  assert.equal(await form.getByText("JPG, PNG, or WebP. Maximum 2 MB.").count(), 1);
  assert.equal(await form.getByText("0 / 2,000 characters").count(), 1);
  await form.locator('textarea[name="description"]').fill("A synthetic description for notification and reset verification.");
  assert.equal(await form.getByText("64 / 2,000 characters").count(), 1);
  await form.locator('input[type="file"]').setInputFiles("public/academic-library-interior.jpg");
  await form.getByText(/Selected: academic-library-interior\.jpg/).waitFor();
  await form.getByRole("button", { name: "View full preview" }).click();
  await page.getByRole("dialog", { name: /Full preview/ }).waitFor();
  await page.screenshot({ path: "tmp/book-cover-notification-refinement/add-book-full-preview-desktop.png", fullPage: true });
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog", { name: /Full preview/ }).count(), 0);
  await form.getByRole("button", { name: "Clear selected cover" }).click();
  assert.equal(await form.locator('input[type="file"]').inputValue(), "");
  assert.equal(await form.getByText(/Selected:/).count(), 0);
  await page.screenshot({ path: "tmp/book-cover-notification-refinement/add-book-empty-desktop.png", fullPage: true });
  process.stdout.write("PASS desktop cover selection, contained preview, Escape close, clear state, and counter\n");

  await form.locator('input[name="title"]').fill(title);
  await form.locator('input[name="author"]').fill("SYNTHETIC Notification Tester");
  await form.locator('input[name="category"]').fill("Fiction");
  await form.getByRole("option", { name: "Fiction", exact: true }).click();
  await form.getByRole("button", { name: "Add book" }).click();
  await page.getByRole("status").filter({ hasText: "Book added to the inventory." }).waitFor({ timeout: 20_000 });
  created = true;
  form = page.locator('form:has(input[name="title"])').first();
  assert.equal(await form.locator('input[name="title"]').inputValue(), "");
  assert.equal(await form.locator('input[name="author"]').inputValue(), "");
  assert.equal(await form.locator('input[name="category"]').inputValue(), "");
  assert.equal(await form.locator('textarea[name="description"]').inputValue(), "");
  assert.equal(await form.locator('input[type="file"]').inputValue(), "");
  assert.equal(await form.getByText("0 / 2,000 characters").count(), 1);
  process.stdout.write("PASS successful Add Book resets entered fields, category, cover state, and character counter\n");
  await new Promise((resolve) => setTimeout(resolve, 5500));
  assert.equal(await page.getByRole("status").filter({ hasText: "Book added to the inventory." }).count(), 0);
  process.stdout.write("PASS success notification auto-dismisses after approximately five seconds\n");
  const card = page.locator("article").filter({ hasText: title }).first();
  await card.getByRole("button", { name: "Delete empty book" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete book" }).click();
  await card.waitFor({ state: "detached", timeout: 20_000 });
  created = false;
  await desktop.close();

  const mobile = await browser.newContext({ viewport: { width: 375, height: 667 } });
  const mobilePage = await mobile.newPage();
  await signIn(mobilePage);
  await mobilePage.goto(`${base}/librarian/inventory`, { waitUntil: "networkidle" });
  form = mobilePage.locator('form:has(input[name="title"])').first();
  await form.locator('input[type="file"]').setInputFiles("public/academic-library-interior.jpg");
  await form.getByRole("button", { name: "View full preview" }).click();
  await mobilePage.getByRole("dialog", { name: /Full preview/ }).waitFor();
  await mobilePage.screenshot({ path: "tmp/book-cover-notification-refinement/add-book-full-preview-mobile.png", fullPage: true });
  const size = await mobilePage.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(size.width <= size.inner, "Mobile cover preview introduced horizontal overflow.");
  await mobilePage.getByRole("button", { name: "Close preview" }).click();
  assert.equal(await mobilePage.getByRole("dialog").count(), 0);
  await mobile.close();
  process.stdout.write("PASS mobile 375px preview, close action, and overflow check\n");
} finally {
  if (created) process.stdout.write(`CLEANUP_REQUIRED ${title}\n`);
  await browser.close();
}
