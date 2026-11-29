import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const root = process.cwd();
const migrationDir = join(root, "supabase", "migrations");
const migrationFiles = readdirSync(migrationDir)
  .filter((file) => file.endsWith(".sql"))
  .sort();

assert.ok(migrationFiles.length > 0, "At least one SQL migration must exist.");

const db = new PGlite();
const fixtureIds = {
  studentA: "10000000-0000-4000-8000-000000000001",
  studentB: "10000000-0000-4000-8000-000000000002",
  librarian: "10000000-0000-4000-8000-000000000003",
  administrator: "10000000-0000-4000-8000-000000000004",
};
const fixtureCopy = "20000000-0000-4000-8000-000000000001";
const fixtureBook = "30000000-0000-4000-8000-000000000001";

let passed = 0;

function pass(name) {
  passed += 1;
  process.stdout.write(`PASS ${name}\n`);
}

async function asRole(role, userId, work, commit = false) {
  await db.exec("begin");
  try {
    await db.exec(`set local role ${role}`);
    await db.query(
      "select pg_catalog.set_config('request.jwt.claim.sub', $1, true)",
      [userId ?? ""],
    );
    const result = await work();
    await db.exec(commit ? "commit" : "rollback");
    return result;
  } catch (error) {
    await db.exec("rollback");
    throw error;
  }
}

async function expectDatabaseError(work, code) {
  let caught;
  try {
    await work();
  } catch (error) {
    caught = error;
  }
  assert.ok(caught, `Expected database error ${code}.`);
  assert.equal(caught.code, code, `Expected database error ${code}.`);
}

async function expectConstraintWithSavepoint(work, code) {
  await db.exec("begin; savepoint constraint_check");
  await expectDatabaseError(work, code);
  await db.exec("rollback to savepoint constraint_check; rollback");
}

async function expectErrorAs(role, userId, work, code) {
  await expectDatabaseError(() => asRole(role, userId, work, true), code);
}

try {
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    create schema auth;
    create table auth.users (
      id uuid primary key,
      raw_user_meta_data jsonb not null default '{}'::jsonb
    );
    create function auth.uid() returns uuid
      language sql stable
      as $$ select nullif(pg_catalog.current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on function auth.uid() to authenticated;
  `);

  for (const file of migrationFiles) {
    await db.exec(readFileSync(join(migrationDir, file), "utf8"));
  }
  pass("all versioned migrations apply to isolated PostgreSQL-compatible database");

  const tables = await db.query(`
    select c.relname
    from pg_catalog.pg_class as c
    join pg_catalog.pg_namespace as n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
    order by c.relname
  `);
  assert.deepEqual(
    tables.rows.map((row) => row.relname),
    ["book_copies", "books", "borrowings", "library_policies", "reservations", "users"],
  );
  const rls = await db.query(`
    select c.relname, c.relrowsecurity
    from pg_catalog.pg_class as c
    join pg_catalog.pg_namespace as n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = any($1::text[])
  `, [["users", "books", "book_copies", "reservations", "borrowings", "library_policies"]]);
  assert.equal(rls.rows.length, 6);
  assert.ok(rls.rows.every((row) => row.relrowsecurity));
  pass("six proposal tables exist and all have RLS enabled");

  const grants = await db.query(`
    select
      has_table_privilege('anon', 'public.books', 'select') as anon_can_read_books,
      has_table_privilege('authenticated', 'public.books', 'insert') as can_insert_books,
      has_table_privilege('authenticated', 'public.books', 'update') as can_update_books,
      has_table_privilege('authenticated', 'public.books', 'delete') as can_delete_books,
      has_column_privilege('authenticated', 'public.book_copies', 'copy_code', 'update') as can_update_copy_code,
      has_column_privilege('authenticated', 'public.book_copies', 'status', 'update') as can_update_copy_status,
      has_column_privilege('authenticated', 'public.users', 'display_name', 'update') as can_update_name,
      has_column_privilege('authenticated', 'public.users', 'role', 'update') as can_update_role,
      has_column_privilege('authenticated', 'public.users', 'account_status', 'update') as can_update_account_status,
      has_column_privilege('authenticated', 'public.library_policies', 'classification', 'update') as can_update_policy_classification,
      has_function_privilege('anon', 'public.request_book_reservation(uuid)', 'execute') as anon_can_reserve,
      has_function_privilege('authenticated', 'public.request_book_reservation(uuid)', 'execute') as student_can_call_reserve,
      has_function_privilege('anon', 'public.admin_set_user_status(uuid, text)', 'execute') as anon_can_manage_status,
      has_function_privilege('authenticated', 'public.admin_set_user_status(uuid, text)', 'execute') as auth_can_manage_status
  `);
  assert.equal(grants.rows[0].anon_can_read_books, false);
  assert.equal(grants.rows[0].can_insert_books, true);
  assert.equal(grants.rows[0].can_update_books, true);
  assert.equal(grants.rows[0].can_delete_books, true);
  assert.equal(grants.rows[0].can_update_copy_code, true);
  assert.equal(grants.rows[0].can_update_copy_status, false);
  assert.equal(grants.rows[0].can_update_name, true);
  assert.equal(grants.rows[0].can_update_role, false);
  assert.equal(grants.rows[0].can_update_account_status, false);
  assert.equal(grants.rows[0].can_update_policy_classification, false);
  assert.equal(grants.rows[0].anon_can_reserve, false);
  assert.equal(grants.rows[0].student_can_call_reserve, true);
  assert.equal(grants.rows[0].anon_can_manage_status, false);
  assert.equal(grants.rows[0].auth_can_manage_status, true);
  pass("explicit grants deny anonymous access and block direct role changes");

  for (const [name, userId] of Object.entries(fixtureIds)) {
    const metadata = name === "studentA"
      ? { display_name: "Synthetic Student A", role: "administrator" }
      : {};
    await db.query("insert into auth.users (id, raw_user_meta_data) values ($1, $2)", [userId, metadata]);
  }
  await db.query("update public.users set role = 'librarian' where id = $1", [fixtureIds.librarian]);
  await db.query("update public.users set role = 'administrator' where id = $1", [fixtureIds.administrator]);
  await db.query(
    "insert into public.books (id, title, author, category) values ($1, $2, $3, $4)",
    [fixtureBook, "Synthetic Test Book", "Synthetic Test Author", "Synthetic Testing"],
  );
  await db.query(
    "insert into public.book_copies (id, book_id, copy_code) values ($1, $2, $3)",
    [fixtureCopy, fixtureBook, "SYNTH-COPY-001"],
  );
  const eligibleBookId = "30000000-0000-4000-8000-000000000002";
  await db.query(
    "insert into public.books (id, title, author, category) values ($1, $2, $3, $4)",
    [eligibleBookId, "Synthetic Eligible Book", "Synthetic Inventory Author", "Synthetic Testing"],
  );
  pass("synthetic Auth profiles, book, and physical copy fixtures created");

  const signupProfile = await db.query(
    "select role, display_name from public.users where id = $1",
    [fixtureIds.studentA],
  );
  assert.deepEqual(signupProfile.rows, [{ role: "student", display_name: "Synthetic Student A" }]);
  pass("Auth signup creates a student profile and ignores a client-supplied privileged role");

  await expectErrorAs("anon", null, () => db.query("select * from public.books"), "42501");
  const studentProfiles = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("select id, role from public.users"),
  );
  assert.deepEqual(studentProfiles.rows, [{ id: fixtureIds.studentA, role: "student" }]);
  await expectErrorAs("authenticated", fixtureIds.studentA, () =>
    db.query("update public.users set role = 'administrator' where id = $1", [fixtureIds.studentA]),
  "42501");
  pass("anonymous table access is denied; students see only their profile and cannot change roles");

  await expectErrorAs("authenticated", fixtureIds.studentA, () =>
    db.query("insert into public.books (title, author) values ('Student write attempt', 'Synthetic Author')"),
  "42501");
  const studentBookEdit = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("update public.books set title = 'Student edit attempt' where id = $1 returning id", [fixtureBook]), true,
  );
  assert.equal(studentBookEdit.rows.length, 0);
  const studentBookDelete = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("delete from public.books where id = $1 returning id", [eligibleBookId]), true,
  );
  assert.equal(studentBookDelete.rows.length, 0);
  await expectErrorAs("authenticated", fixtureIds.studentA, () =>
    db.query("insert into public.book_copies (book_id, copy_code) values ($1, 'STUDENT-COPY')", [fixtureBook]),
  "42501");
  const studentCopyEdit = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("update public.book_copies set copy_code = 'STUDENT-EDIT' where id = $1 returning id", [fixtureCopy]), true,
  );
  assert.equal(studentCopyEdit.rows.length, 0);
  pass("students cannot insert, update, or delete book or copy inventory records");

  const staffBookId = "30000000-0000-4000-8000-000000000003";
  await asRole("authenticated", fixtureIds.librarian, async () => {
    await db.query("insert into public.books (id, title, author, category) values ($1, 'Synthetic Staff Book', 'Synthetic Author', 'Synthetic Testing')", [staffBookId]);
    await db.query("update public.books set title = 'Synthetic Staff Book Updated' where id = $1", [staffBookId]);
    const { rows } = await db.query("insert into public.book_copies (book_id, copy_code) values ($1, 'SYNTH-STAFF-COPY') returning id", [staffBookId]);
    const staffCopyId = rows[0].id;
    await db.query("update public.book_copies set copy_code = 'SYNTH-STAFF-COPY-UPDATED' where id = $1", [staffCopyId]);
    await db.query("delete from public.book_copies where id = $1", [staffCopyId]);
    await db.query("delete from public.books where id = $1", [staffBookId]);
  }, true);
  const adminBookId = "30000000-0000-4000-8000-000000000004";
  await asRole("authenticated", fixtureIds.administrator, () =>
    db.query("insert into public.books (id, title, author) values ($1, 'Synthetic Admin Book', 'Synthetic Author')", [adminBookId]), true,
  );
  await asRole("authenticated", fixtureIds.administrator, () =>
    db.query("delete from public.books where id = $1", [adminBookId]), true,
  );
  await expectConstraintWithSavepoint(
    () => db.query("insert into public.book_copies (book_id, copy_code) values ($1, 'SYNTH-COPY-001')", [eligibleBookId]),
    "23505",
  );
  pass("librarians and administrators can manage inventory; copy identifiers remain unique");

  await expectErrorAs("authenticated", fixtureIds.studentA, () =>
    db.query("insert into public.reservations (student_id, copy_id) values ($1, $2)", [fixtureIds.studentA, fixtureCopy]),
  "42501");
  const reservationResult = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("select public.request_book_reservation($1) as id", [fixtureCopy]),
    true,
  );
  const reservationId = reservationResult.rows[0].id;
  assert.ok(reservationId);
  await expectConstraintWithSavepoint(
    () => db.query("insert into public.reservations (student_id, copy_id) values ($1, $2)", [fixtureIds.studentB, fixtureCopy]),
    "23505",
  );
  const ownReservations = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("select id from public.reservations"),
  );
  const otherReservations = await asRole("authenticated", fixtureIds.studentB, () =>
    db.query("select id from public.reservations"),
  );
  assert.equal(ownReservations.rows.length, 1);
  assert.equal(otherReservations.rows.length, 0);
  await expectErrorAs("authenticated", fixtureIds.studentB, () =>
    db.query("select public.request_book_reservation($1)", [fixtureCopy]),
  "23514");
  await expectErrorAs("authenticated", fixtureIds.studentB, () =>
    db.query("select public.cancel_book_reservation($1)", [reservationId]),
  "42501");
  pass("reservation RPC enforces ownership, prevents duplicate copy claims, and keeps requests private");

  const librarianReservations = await asRole("authenticated", fixtureIds.librarian, () =>
    db.query("select id, status from public.reservations"),
  );
  assert.equal(librarianReservations.rows.length, 1);
  await asRole("authenticated", fixtureIds.librarian, () =>
    db.query("select public.review_book_reservation($1, 'approved')", [reservationId]),
    true,
  );
  const dueAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const loanResult = await asRole("authenticated", fixtureIds.librarian, () =>
    db.query("select public.create_book_loan($1, $2, $3, $4) as id", [fixtureIds.studentA, fixtureCopy, dueAt, reservationId]),
    true,
  );
  const borrowingId = loanResult.rows[0].id;
  assert.ok(borrowingId);
  await expectConstraintWithSavepoint(
    () => db.query(
      "insert into public.borrowings (student_id, copy_id, borrowed_by, due_at) values ($1, $2, $3, $4)",
      [fixtureIds.studentB, fixtureCopy, fixtureIds.librarian, dueAt],
    ),
    "23505",
  );
  const transactionState = await db.query(`
    select c.status as copy_status, r.status as reservation_status, b.returned_at
    from public.book_copies as c
    join public.reservations as r on r.copy_id = c.id
    join public.borrowings as b on b.copy_id = c.id
    where c.id = $1
  `, [fixtureCopy]);
  assert.deepEqual(transactionState.rows[0], {
    copy_status: "on_loan",
    reservation_status: "fulfilled",
    returned_at: null,
  });
  const otherLoans = await asRole("authenticated", fixtureIds.studentB, () =>
    db.query("select id from public.borrowings"),
  );
  assert.equal(otherLoans.rows.length, 0);
  await expectErrorAs("authenticated", fixtureIds.librarian, () =>
    db.query("select public.create_book_loan($1, $2, $3, null)", [fixtureIds.librarian, fixtureCopy, dueAt]),
  "23514");
  await expectErrorAs("authenticated", fixtureIds.librarian, () =>
    db.query("delete from public.borrowings where id = $1", [borrowingId]),
  "42501");
  pass("librarian loan operation is atomic, rejects a staff account as the borrower, blocks duplicate active loans, and keeps history read-only to clients");

  await expectErrorAs("authenticated", fixtureIds.studentA, () =>
    db.query("select public.admin_set_user_role($1, 'administrator')", [fixtureIds.studentA]),
  "42501");
  await asRole("authenticated", fixtureIds.administrator, () =>
    db.query("select public.admin_set_user_role($1, 'librarian')", [fixtureIds.studentB]),
    true,
  );
  const assignedRole = await db.query("select role from public.users where id = $1", [fixtureIds.studentB]);
  assert.equal(assignedRole.rows[0].role, "librarian");
  await expectErrorAs("authenticated", fixtureIds.administrator, () =>
    db.query("select public.admin_set_user_role($1, 'student')", [fixtureIds.administrator]),
  "22023");
  pass("only an administrator can assign another account's role; self-role changes are rejected");

  await asRole("authenticated", fixtureIds.librarian, () =>
    db.query("select public.return_book_loan($1)", [borrowingId]),
    true,
  );
  const returnedLoan = await db.query(
    "select returned_at, returned_by from public.borrowings where id = $1",
    [borrowingId],
  );
  assert.ok(returnedLoan.rows[0].returned_at);
  assert.equal(returnedLoan.rows[0].returned_by, fixtureIds.librarian);
  const availableCopy = await db.query("select status from public.book_copies where id = $1", [fixtureCopy]);
  assert.equal(availableCopy.rows[0].status, "available");
  await expectErrorAs("authenticated", fixtureIds.librarian, () =>
    db.query("select public.return_book_loan($1)", [borrowingId]),
  "23514");
  pass("return records are preserved and duplicate returns are rejected");

  const policyResult = await asRole("authenticated", fixtureIds.librarian, () =>
    db.query(
      "insert into public.library_policies (title, content, version) values ($1, $2, 1) returning id, status, classification, created_by",
      ["SYNTHETIC TEST ONLY", "This is a test fixture, not an official library policy."],
    ),
    true,
  );
  const policyId = policyResult.rows[0].id;
  assert.equal(policyResult.rows[0].status, "draft");
  assert.equal(policyResult.rows[0].classification, "provisional");
  assert.equal(policyResult.rows[0].created_by, fixtureIds.librarian);
  await asRole("authenticated", fixtureIds.administrator, () =>
    db.query("update public.library_policies set content = $1 where id = $2", ["Edited synthetic draft; not a library policy.", policyId]), true,
  );
  const hiddenDraft = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("select id from public.library_policies"),
  );
  assert.equal(hiddenDraft.rows.length, 0);
  await asRole("authenticated", fixtureIds.librarian, () =>
    db.query("select public.publish_library_policy($1)", [policyId]),
    true,
  );
  const visibleApproved = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("select status, content from public.library_policies where id = $1", [policyId]),
  );
  assert.equal(visibleApproved.rows[0].status, "approved");
  assert.match(visibleApproved.rows[0].content, /Edited synthetic draft/);
  const policyClassification = await db.query("select classification from public.library_policies where id = $1", [policyId]);
  assert.equal(policyClassification.rows[0].classification, "provisional");
  await expectErrorAs("authenticated", fixtureIds.studentA, () =>
    db.query("select public.set_library_policy_classification($1, 'official')", [policyId]),
  "42501");
  await expectErrorAs("authenticated", fixtureIds.librarian, () =>
    db.query("select public.set_library_policy_classification($1, 'official')", [policyId]),
  "42501");
  await asRole("authenticated", fixtureIds.administrator, () =>
    db.query("select public.set_library_policy_classification($1, 'official')", [policyId]),
    true,
  );
  await expectErrorAs("authenticated", fixtureIds.librarian, () =>
    db.query("update public.library_policies set content = $1 where id = $2", ["Changed synthetic text.", policyId]),
  "23514");
  await expectErrorAs("authenticated", fixtureIds.administrator, () =>
    db.query("update public.library_policies set content = $1 where id = $2", ["Changed synthetic text.", policyId]),
  "23514");
  const preservedPolicy = await db.query("select status, classification, content from public.library_policies where id = $1", [policyId]);
  assert.deepEqual(preservedPolicy.rows[0], { status: "approved", classification: "official", content: "Edited synthetic draft; not a library policy." });
  const approvedPolicyVisibility = await asRole("authenticated", fixtureIds.studentA, () =>
    db.query("select id from public.library_policies"),
  );
  assert.equal(approvedPolicyVisibility.rows.length, 1);
  pass("policy versions default to provisional; only administrators can mark approved text official and approved text cannot be edited in place");

  await asRole("authenticated", fixtureIds.administrator, () =>
    db.query("select public.admin_set_user_status($1, 'suspended')", [fixtureIds.studentA]), true,
  );
  const suspendedOwnProfile = await asRole("authenticated", fixtureIds.studentA, () => db.query("select id from public.users"));
  const suspendedBooks = await asRole("authenticated", fixtureIds.studentA, () => db.query("select id from public.books"));
  const suspendedLoans = await asRole("authenticated", fixtureIds.studentA, () => db.query("select id from public.borrowings"));
  assert.equal(suspendedOwnProfile.rows.length, 1);
  assert.equal(suspendedBooks.rows.length, 0);
  assert.equal(suspendedLoans.rows.length, 0);
  await expectErrorAs("authenticated", fixtureIds.studentA, () =>
    db.query("select public.admin_set_user_status($1, 'active')", [fixtureIds.studentA]), "42501",
  );
  await asRole("authenticated", fixtureIds.administrator, () =>
    db.query("select public.admin_set_user_status($1, 'active')", [fixtureIds.studentA]), true,
  );
  pass("suspension blocks protected database reads while preserving own profile and history; self-reactivation is denied");

  const historyCount = await db.query("select count(*)::int as count from public.borrowings where id = $1", [borrowingId]);
  assert.equal(historyCount.rows[0].count, 1);
  await expectDatabaseError(
    () => db.query("delete from public.books where id = $1", [fixtureBook]),
    "23001",
  );
  pass("foreign keys protect catalog records linked to preserved borrowing history");

  process.stdout.write(`\n${passed} database security checks passed. No hosted Supabase resources were accessed.\n`);
} finally {
  await db.close();
}
