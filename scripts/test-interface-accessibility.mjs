import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
  if (match && process.env[match[1]] === undefined) {
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[match[1]] = value;
  }
}

const base = "http://localhost:3000";
const accounts = {
  student: [process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  librarian: [process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
  administrator: [process.env.PHASE5_ADMIN_EMAIL, process.env.PHASE5_ADMIN_PASSWORD],
};
assert.ok(Object.values(accounts).flat().every(Boolean));
assert.ok(Object.values(accounts).every(([email]) => email.endsWith("@example.test")));

const pages = {
  student: ["/student", "/student/catalog", "/student/reservations", "/student/active-borrowings", "/student/due-dates", "/student/borrowing-history", "/student/library-assistant"],
  librarian: ["/librarian", "/librarian/inventory", "/librarian/physical-copies", "/librarian/pending-reservations", "/librarian/borrowing-transactions", "/librarian/return-transactions", "/librarian/overdue-books"],
  administrator: ["/administrator", "/administrator/users", "/administrator/policies", "/administrator/reports"],
};
const findings = [];
const browser = await chromium.launch({ headless: true, channel: "chrome" });
let context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
let page = await context.newPage();

try {
  for (const [role, routes] of Object.entries(pages)) {
    const [email, password] = accounts[role];
    await page.goto(`${base}/login`);
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL(new RegExp(`/${role}(?:/|$)`), { timeout: 20_000 });

    for (const route of routes) {
      for (const viewport of [{ width: 1365, height: 900 }, { width: 390, height: 844 }]) {
        await page.setViewportSize(viewport);
        await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded" });
        await page.locator("main").first().waitFor({ timeout: 15_000 });
        let focusVisible = true;
        if (viewport.width === 1365) {
          await page.keyboard.press("Tab");
          focusVisible = await page.evaluate(() => {
            const element = document.activeElement;
            if (!element || element === document.body || !element.matches(":focus-visible")) return false;
            const style = getComputedStyle(element);
            return (style.outlineStyle !== "none" && style.outlineWidth !== "0px") || style.boxShadow !== "none";
          });
        }
        const result = await page.evaluate(() => {
          const visible = (element) => element.checkVisibility({ checkVisibilityCSS: true });
          const controls = [...document.querySelectorAll("input:not([type=hidden]), select, textarea")].filter(visible);
          const unlabeledControls = controls.filter((element) => {
            const id = element.id;
            return !element.getAttribute("aria-label") && !element.getAttribute("aria-labelledby") && !element.getAttribute("title") && !(id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) && !element.closest("label");
          }).length;
          const unnamedButtons = [...document.querySelectorAll("button")].filter(visible).filter((element) => !element.getAttribute("aria-label") && !element.getAttribute("title") && !element.innerText.trim()).length;
          const brokenAnchors = [...document.querySelectorAll("a")].filter(visible).filter((element) => !element.getAttribute("href") || (!element.innerText.trim() && !element.getAttribute("aria-label"))).length;
          return {
            hasMain: !!document.querySelector("main"),
            headingCount: document.querySelectorAll("h1").length,
            width: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            unlabeledControls,
            unnamedButtons,
            brokenAnchors,
          };
        });
        if (!result.hasMain || result.headingCount !== 1 || result.width > result.innerWidth || result.unlabeledControls || result.unnamedButtons || result.brokenAnchors || !focusVisible) {
          findings.push({ role, route, viewport: viewport.width, focusVisible, ...result });
        }
      }
      process.stdout.write(`Checked ${role} ${route} at desktop and mobile widths\n`);
    }
    await context.close();
    context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
    page = await context.newPage();
  }
  for (const route of ["/", "/login", "/register"]) {
    for (const viewport of [{ width: 1365, height: 900 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded" });
      await page.locator("main").first().waitFor({ timeout: 15_000 });
      const result = await page.evaluate(() => ({
        hasMain: !!document.querySelector("main"),
        headingCount: document.querySelectorAll("h1").length,
        width: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        unlabeledControls: [...document.querySelectorAll("input:not([type=hidden]), select, textarea")].filter((element) => element.checkVisibility({ checkVisibilityCSS: true })).filter((element) => {
          const id = element.id;
          return !element.getAttribute("aria-label") && !element.getAttribute("aria-labelledby") && !element.getAttribute("title") && !(id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) && !element.closest("label");
        }).length,
      }));
      if (!result.hasMain || result.headingCount !== 1 || result.width > result.innerWidth || result.unlabeledControls) findings.push({ route, viewport: viewport.width, ...result });
      process.stdout.write(`Checked public ${route} at desktop and mobile widths\n`);
    }
  }
} finally {
  await context.close();
  await browser.close();
}

if (findings.length) {
  process.stdout.write(`${JSON.stringify(findings)}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`PASS all ${Object.values(pages).flat().length} role pages and 3 public pages have expected landmarks/headings, labeled controls, no visible unnamed actions or broken links, no horizontal overflow at desktop/mobile widths; desktop keyboard focus indicators passed.\n`);
}
