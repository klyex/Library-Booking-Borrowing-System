import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3200";
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[match[1]] = value;
  }
}

const accounts = {
  student: { email: process.env.PHASE5_STUDENT_EMAIL, password: process.env.PHASE5_STUDENT_PASSWORD, home: "/student" },
  librarian: { email: process.env.PHASE5_LIBRARIAN_EMAIL, password: process.env.PHASE5_LIBRARIAN_PASSWORD, home: "/librarian" },
  administrator: { email: process.env.PHASE5_ADMIN_EMAIL, password: process.env.PHASE5_ADMIN_PASSWORD, home: "/administrator" },
};
assert.ok(Object.values(accounts).every((account) => account.email && account.password));
assert.ok(Object.values(accounts).every((account) => account.email.endsWith("@example.test")));

const browser = await chromium.launch({ headless: true, channel: "chrome" });
try {
  for (const [role, account] of Object.entries(accounts)) {
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
    try {
      const page = await desktop.newPage();
      await page.goto(`${base}/login`, { waitUntil: "domcontentloaded" });
      await page.locator("#email").fill(account.email);
      await page.locator("#password").fill(account.password);
      await page.getByRole("button", { name: "Sign in" }).click();
      await page.waitForURL(new RegExp(`${account.home}(?:/|$)`), { timeout: 20000 });

      const profileButton = page.getByRole("button", { name: /Account menu for/i });
      await profileButton.click();
      await page.getByRole("menuitem", { name: "Sign out" }).click();
      await page.getByRole("button", { name: "Stay signed in" }).click();
      await page.waitForTimeout(250);
      assert.match(page.url(), new RegExp(`${account.home}(?:/|$)`), `${role} cancellation must preserve the session`);

      if (!(await page.getByRole("menu", { name: "Account menu" }).isVisible().catch(() => false))) await profileButton.click();
      await page.getByRole("menuitem", { name: "Sign out" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "Sign out", exact: true }).click();
      await page.waitForURL(/\/login\?message=/, { timeout: 20000 });
      await page.reload({ waitUntil: "domcontentloaded" });
      assert.match(page.url(), /\/login\?message=/, `${role} refresh after logout must remain public`);

      await page.goto(`${base}${account.home}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);
      assert.match(page.url(), /\/login(?:\?|$)/, `${role} protected route must reject the signed-out session`);
      await page.goBack({ waitUntil: "domcontentloaded" });
      await page.waitForTimeout(300);
      assert.match(page.url(), /\/login(?:\?|$)/, `${role} back navigation must not restore protected access`);

      const mobilePage = await mobile.newPage();
      await mobilePage.goto(`${base}/login`, { waitUntil: "domcontentloaded" });
      await mobilePage.locator("#email").fill(account.email);
      await mobilePage.locator("#password").fill(account.password);
      await mobilePage.getByRole("button", { name: "Sign in" }).click();
      await mobilePage.waitForURL(new RegExp(`${account.home}(?:/|$)`), { timeout: 20000 });
      await mobilePage.getByRole("button", { name: /Account menu for/i }).click();
      assert.ok(await mobilePage.getByRole("menu", { name: "Account menu" }).isVisible(), `${role} mobile account menu must open`);
      await mobilePage.getByRole("menuitem", { name: "Sign out" }).click();
      await mobilePage.getByRole("dialog").getByRole("button", { name: "Sign out", exact: true }).click();
      await mobilePage.waitForURL(/\/login\?message=/, { timeout: 20000 });

      // A fresh sign-in after logout proves the session can be replaced cleanly.
      await page.goto(`${base}/login`, { waitUntil: "domcontentloaded" });
      await page.locator("#email").fill(account.email);
      await page.locator("#password").fill(account.password);
      await page.getByRole("button", { name: "Sign in" }).click();
      await page.waitForURL(new RegExp(`${account.home}(?:/|$)`), { timeout: 20000 });
      process.stdout.write(`PASS ${role} desktop/mobile cancel, confirmed logout, protection, and re-login\n`);
    } finally {
      await desktop.close();
      await mobile.close();
    }
  }
} finally {
  await browser.close();
}
process.stdout.write(`PASS logout regression checks completed against ${base} without printing credentials\n`);
