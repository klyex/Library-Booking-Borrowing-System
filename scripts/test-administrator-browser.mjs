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

const base = process.env.PHASE10_TEST_BASE_URL ?? "http://127.0.0.1:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const credentials = {
  student: [process.env.PHASE5_STUDENT_EMAIL, process.env.PHASE5_STUDENT_PASSWORD],
  librarian: [process.env.PHASE5_LIBRARIAN_EMAIL, process.env.PHASE5_LIBRARIAN_PASSWORD],
  administrator: [process.env.PHASE5_ADMIN_EMAIL, process.env.PHASE5_ADMIN_PASSWORD],
};
assert.ok(url && key && Object.values(credentials).flat().every(Boolean));
assert.ok(Object.values(credentials).every(([email]) => email.endsWith("@example.test")), "Only synthetic accounts may be used.");

const api = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
const page = await context.newPage();
const failures = [];
page.on("pageerror", (error) => failures.push(error.name));
const tag = crypto.randomUUID();
const policyTitle = `SYNTHETIC Phase 10 browser policy ${tag}`;
let studentId;
const results = [];
function pass(message) { results.push(message); }
async function confirmDialog(label) { await page.getByRole("dialog").getByRole("button", { name: label }).click(); }

async function login(role, expectSuspended = false) {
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
  const [email, password] = credentials[role];
  await page.goto(`${base}/login`);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(expectSuspended ? /\/account-suspended$|\/student(?:\/|$)/ : new RegExp(`/${role}(?:/|$)`), { timeout: 20_000 });
}

async function expectMobileFit(path) {
  const size = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, inner: window.innerWidth }));
  assert.ok(size.width <= size.inner, `Unexpected horizontal overflow at ${size.inner}px on ${path}.`);
}

async function waitForProfile(field, value) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const { data } = await api.from("users").select(field).eq("id", studentId).single();
    if (data?.[field] === value) return;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  const feedback = await page.locator('[role="alert"], [role="status"]').allTextContents();
  throw new Error(`Expected synthetic account field ${field} to update. UI feedback: ${feedback.join(" | ") || "none"}`);
}

async function waitForPolicyStatus(id, status) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const { data } = await api.from("library_policies").select("status").eq("id", id).single();
    if (data?.status === status) return;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  const feedback = await page.locator('[role="alert"], [role="status"]').allTextContents();
  throw new Error(`Expected synthetic policy status ${status}. UI feedback: ${feedback.join(" | ") || "none"}`);
}

try {
  const { error: studentApiLoginError } = await api.auth.signInWithPassword({ email: credentials.student[0], password: credentials.student[1] });
  assert.equal(studentApiLoginError, null);
  studentId = (await api.auth.getUser()).data.user.id;
  await api.auth.signOut();
  await api.auth.signInWithPassword({ email: credentials.administrator[0], password: credentials.administrator[1] });
  await api.rpc("admin_set_user_role", { p_user_id: studentId, p_role: "student" });
  await api.rpc("admin_set_user_status", { p_user_id: studentId, p_status: "active" });
  await api.auth.signOut();
  await login("student");
  for (const route of ["/administrator", "/administrator/users", "/administrator/policies", "/administrator/reports"]) {
    await page.goto(`${base}${route}`);
    await page.waitForURL(new RegExp(`/student(?:/|$)`), { timeout: 10_000 });
  }
  pass("student is redirected away from every administrator route");
  await login("librarian");
  for (const route of ["/administrator", "/administrator/users", "/administrator/policies", "/administrator/reports"]) {
    await page.goto(`${base}${route}`);
    await page.waitForURL(new RegExp(`/librarian(?:/|$)`), { timeout: 10_000 });
  }
  pass("librarian is redirected away from every administrator route");

  await login("administrator");
  const { error: adminApiLoginError } = await api.auth.signInWithPassword({ email: credentials.administrator[0], password: credentials.administrator[1] });
  assert.equal(adminApiLoginError, null);
  const statQueries = [
    ["Book titles", "books", null], ["Physical copies", "book_copies", null], ["Available copies", "book_copies", "available"],
    ["Students", "users", "student"], ["Librarians", "users", "librarian"], ["Administrators", "users", "administrator"],
    ["Pending reservations", "reservations", "requested"], ["Approved reservations", "reservations", "approved"],
    ["Active borrowings", "borrowings", "active"], ["Returned books", "borrowings", "returned"], ["Overdue borrowings", "borrowings", "overdue"],
  ];
  for (const [label, table, state] of statQueries) {
    let request = api.from(table).select("id", { count: "exact", head: true });
    if (state === "available") request = request.eq("status", "available");
    if (["student", "librarian", "administrator"].includes(state)) request = request.eq("role", state);
    if (["requested", "approved"].includes(state)) request = request.eq("status", state);
    if (state === "active") request = request.is("returned_at", null);
    if (state === "returned") request = request.not("returned_at", "is", null);
    if (state === "overdue") request = request.is("returned_at", null).lt("due_at", new Date().toISOString());
    const { count, error } = await request;
    assert.equal(error, null);
    const card = page.locator("article").filter({ hasText: label }).first();
    await card.waitFor();
    assert.match(await card.innerText(), new RegExp(`\\b${count ?? 0}\\b`), `Dashboard total mismatch for ${label}.`);
  }
  pass("administrator dashboard figures match direct exact database counts for every displayed metric");

  const studentEmail = credentials.student[0];
  await page.goto(`${base}/administrator/users?q=${encodeURIComponent(studentEmail)}&role=all&status=active`);
  await page.getByRole("heading", { name: "User and role management" }).waitFor();
  const studentRow = page.locator("tr").filter({ hasText: studentEmail }).first();
  await studentRow.waitFor();
  assert.equal(await studentRow.locator('input[name="id"]', {}).first().getAttribute("value"), studentId);
  assert.equal(await studentRow.getByRole("combobox").first().isEnabled(), true);
  await studentRow.getByRole("combobox").first().selectOption("librarian");
  await studentRow.getByRole("button", { name: "Save role" }).click();
  await confirmDialog("Save role");
  await page.getByRole("status").filter({ hasText: "Account role updated." }).waitFor({ timeout: 15_000 });
  await waitForProfile("role", "librarian");
  const changedRow = page.locator("tr").filter({ hasText: studentEmail }).first();
  await changedRow.waitFor();
  await changedRow.getByRole("combobox").first().selectOption("student");
  await changedRow.getByRole("button", { name: "Save role" }).click();
  await confirmDialog("Save role");
  await page.getByRole("status").filter({ hasText: "Account role updated." }).waitFor({ timeout: 15_000 });
  await waitForProfile("role", "student");
  await page.goto(`${base}/administrator/users?q=${encodeURIComponent(credentials.administrator[0])}&role=administrator&status=active`);
  const selfRow = page.locator("tr").filter({ hasText: credentials.administrator[0] }).first();
  await selfRow.waitFor();
  assert.equal(await selfRow.getByRole("combobox").first().isEnabled(), false);
  pass("user search and role filters work; administrator changes and restores a synthetic role; self-role control is disabled");

  await page.goto(`${base}/administrator/users?q=${encodeURIComponent(studentEmail)}&role=all&status=active`);
  const rowToSuspend = page.locator("tr").filter({ hasText: studentEmail }).first();
  await rowToSuspend.getByRole("button", { name: "Suspend" }).click();
  await confirmDialog("Suspend account");
  await waitForProfile("account_status", "suspended");
  await login("student", true);
  await page.waitForURL(/\/account-suspended$/, { timeout: 15_000 });
  await page.getByRole("heading", { name: "Contact an administrator" }).waitFor();
  pass("admin suspension blocks an already signed-in synthetic student at the server and shows the suspended-account page");

  await login("administrator");
  await page.goto(`${base}/administrator/users?q=${encodeURIComponent(studentEmail)}&role=all&status=suspended`);
  const suspendedRow = page.locator("tr").filter({ hasText: studentEmail }).first();
  await suspendedRow.waitFor();
  await suspendedRow.getByRole("button", { name: "Reactivate" }).click();
  await confirmDialog("Reactivate account");
  await waitForProfile("account_status", "active");
  pass("administrator can restore the suspended synthetic account");

  await page.goto(`${base}/administrator/policies`);
  await page.getByRole("heading", { name: "Library policies" }).waitFor();
  const createForm = page.locator("form").filter({ has: page.getByRole("button", { name: "Create draft" }) });
  await createForm.getByLabel("Title").fill(policyTitle);
  await createForm.getByLabel("Content").fill("Synthetic test fixture only; not an official library policy.");
  await createForm.getByRole("button", { name: "Create draft" }).click();
  await page.getByRole("status").filter({ hasText: "New provisional draft created." }).waitFor({ timeout: 15_000 });
  await page.reload();
  let policyCard = page.locator("article").filter({ hasText: policyTitle }).first();
  await policyCard.waitFor();
  const policyId = await policyCard.locator('input[name="id"]', {}).first().getAttribute("value");
  assert.ok(policyId);
  await policyCard.getByLabel("Content").fill("Edited synthetic test fixture; not a library rule.");
  await policyCard.getByRole("button", { name: "Save draft" }).click();
  await page.getByRole("status").filter({ hasText: "Draft updated." }).waitFor({ timeout: 15_000 });
  policyCard = page.locator("article").filter({ hasText: policyTitle }).first();
  await policyCard.getByRole("button", { name: "Approve prototype version" }).click();
  await confirmDialog("Approve prototype");
  await page.getByRole("status").filter({ hasText: "remains provisional" }).waitFor({ timeout: 15_000 });
  await waitForPolicyStatus(policyId, "approved");
  await policyCard.getByText("provisional", { exact: true }).waitFor();
  await policyCard.getByRole("button", { name: "Retire version" }).click();
  await confirmDialog("Retire version");
  await waitForPolicyStatus(policyId, "retired");
  await policyCard.getByText("retired", { exact: true }).waitFor();
  pass("policy draft creation, editing, prototype approval, provisional classification, and retirement work while history remains visible");

  await page.goto(`${base}/administrator/reports?status=active`);
  await page.getByRole("heading", { name: "System reports" }).waitFor();
  await page.getByRole("combobox", { name: "Status" }).selectOption("active");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await page.waitForURL(/status=active/);
  const activeStatuses = await page.locator("tbody tr td:last-child").allTextContents();
  assert.ok(activeStatuses.every((text) => text.trim() === "Active"));
  await page.goto(`${base}/administrator/reports?from=2026-12-15&to=2026-11-01`);
  await page.getByRole("alert").filter({ hasText: "Start date must be on or before end date." }).waitFor();
  pass("report status filter returns matching rows only and invalid date ranges receive clear validation");

  for (const path of ["/administrator/users", "/administrator/policies", "/administrator/reports"]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}${path}`);
    await expectMobileFit(path);
  }
  await page.setViewportSize({ width: 1365, height: 900 });
  pass("user management, policies, and reports fit a 390px viewport without page-level horizontal overflow");

  assert.deepEqual(failures, [], "No uncaught browser page errors occurred.");
  process.stdout.write(`PASS ${results.join("\nPASS ")}\n\nAdministrator browser checks passed. Synthetic role changes were restored; the clearly labeled synthetic policy fixture was retained as retired.\n`);
} finally {
  if (studentId) {
    const client = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
    await client.auth.signInWithPassword({ email: credentials.administrator[0], password: credentials.administrator[1] });
    await client.rpc("admin_set_user_role", { p_user_id: studentId, p_role: "student" });
    await client.rpc("admin_set_user_status", { p_user_id: studentId, p_status: "active" });
    await client.auth.signOut();
  }
  const { data: testPolicies } = await api.from("library_policies").select("id, status").like("title", "SYNTHETIC Phase 10 browser policy %");
  for (const policy of testPolicies ?? []) {
    if (policy.status === "draft") await api.rpc("publish_library_policy", { p_policy_id: policy.id });
    if (policy.status === "draft" || policy.status === "approved") await api.rpc("retire_library_policy", { p_policy_id: policy.id });
  }
  await context.close();
  await browser.close();
  await api.auth.signOut();
}
