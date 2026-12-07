# Database schema and security

Phase 4 implementation is recorded in `supabase/migrations/20261128233000_initial_library_schema.sql`. Later changes are versioned in `supabase/migrations/`; migrations through `20261129000300_administrator_module_security` are recorded in `supabase_migrations.schema_migrations`. The additive `20261207000100_book_description_cover_storage` migration was applied through the authorized SQL Editor, but its matching managed ledger row was not retained and must be reconciled with the Supabase CLI before future automated migration pushes. Supabase Auth identities remain in `auth.users`; the application profile table is `public.users`.

## Tables and relationships

| Table | Main data | Relationships and purpose |
|---|---|---|
| `users` | Auth ID, role, optional display name, account status, timestamps | One profile per Auth identity. A database trigger creates each profile with the `student` default and may copy a short display name. Client metadata cannot assign a role. Staff roles and active/suspended status can be changed only by protected administrator functions. |
| `books` | Title, author, category, active flag, timestamps | Searchable book record. `is_active` supports hiding a book without deleting its history. |
| `book_copies` | Book ID, unique copy code, status, timestamps | Each physical copy belongs to one book. |
| `reservations` | Student ID, copy ID, status, request/review/cancel timestamps | A reservation targets a physical copy as a provisional prototype choice. Records are retained. |
| `borrowings` | Student ID, copy ID, optional reservation ID, staff IDs, borrowed/due/return timestamps | A returned loan remains in history; routine client updates and deletes are denied. |
| `library_policies` | Title, content, version, draft/approved/retired status, provisional/official classification, creator/approver IDs and timestamps | Only approved content is visible to students. Approved text is immutable; create a new version to preserve history. New drafts are provisional. Official classification requires an administrator confirmation that the library approved the content. |

Key links use foreign keys. Referenced books, copies, users, reservations, and policy authors cannot be deleted while records depend on them. Deleting an Auth identity can remove an unused profile, but transaction or policy references block deletion. No student email or personal student number is copied into the profile table.

## Integrity rules and protected operations

- Copy codes are unique; dates and status values are checked.
- Partial unique indexes allow at most one requested/approved reservation per copy and one active borrowing per copy. A duplicate active student/copy request is also blocked.
- Reservation, approval, cancellation, loan, return, copy availability, role assignment, and policy approval changes use database functions. These functions check caller role and record ownership, lock the copy row before transaction changes, and update related records in one database transaction.
- A student may request an available copy and cancel their own requested or approved reservation. This cancellation behavior is provisional and requires library confirmation before real use.
- Librarians and administrators may approve/decline requests, record loans and returns, and mark an available copy unavailable. Due dates are supplied by staff; the schema does not hard-code loan duration, limits, expiry, renewal, or penalties.
- Borrowing/return rows have no client `UPDATE` or `DELETE` grant. Return functions add the return timestamp and staff ID. Foreign keys protect transaction references.
- Profile roles and account status are not client-updatable. `admin_set_user_role` prevents self-role changes and removal of the last active administrator. `admin_set_user_status` prevents self-suspension and suspending the last active administrator. Suspended users retain their profile and history but cannot use protected application data or role checks, including in an existing session.
- `set_library_policy_classification` is administrator-only and accepts only approved policy versions as official. A trigger blocks changes to approved policy text so a new version is required to preserve history. This workflow does not supply or approve official policy content.

## Row Level Security and grants

RLS is enabled on all six tables. The migration revokes table access from `PUBLIC`, `anon`, and `authenticated`, then grants only needed access to `authenticated`. There is no anonymous catalog grant. Students can read only their own profile, reservations, and borrowings; librarians and administrators can read operational records. Authenticated users can see active catalog entries and approved policy content. Staff can manage catalog and policy drafts through constrained grants and RLS.

Phase 7 migration `20261129000100_staff_book_copy_code_updates` adds one staff-only update policy for `book_copies.copy_code` and the matching column grant. The unique constraint continues to prevent duplicate copy identifiers. Client roles cannot update copy status directly; status changes still use the existing role-checked function. The hosted development project has 15 policies after this additive migration; the other existing RLS policies and grants remain in place.

Phase 9 migration `20261129000200_validate_loan_student_role` replaces the protected loan function to require an existing `student` profile for the borrower and a due date after database loan time. It retains the transaction locks, approved-reservation checks, atomic borrowing/copy/reservation updates, and authenticated-only function grant. It adds no table or RLS policy and does not change table grants. Hosted transaction tests verified the student-role rejection, due-date validation, atomic copy/status updates and duplicate prevention.

Phase 10 migration `20261129000300_administrator_module_security` adds account status and policy classification, administrator-only role/status/classification functions, last-active-administrator safeguards, approved-policy text immutability, and active-account checks in protected RLS/role helpers. API execution grants are explicit for `authenticated` and denied to `anon`. Hosted checks verified the migration version is recorded once and tested the account, policy, and history boundaries.

Automatic Data API grants are disabled for this project, so every table grant is explicit in the migration. `public` schema object creation is revoked from client roles. Function execution is revoked from `PUBLIC` and `anon`; only approved authenticated operations are granted. The Supabase Secret key is used only by server-side Auth Admin operations after checking the administrator's authenticated database profile. It is not used for table queries, must never reach the browser, and remains only in ignored `.env.local`. Database table access continues through the user's publishable-key session and RLS.

Phase 4 hosted verification confirmed all six application tables had RLS enabled, 14 policies and the required indexes, no table grants for `anon`, and the reservation function executable by `authenticated` but not `anon`. Phase 7 added one staff-only copy-code update policy, bringing the hosted count to 15. Phase 8 reuses the existing `request_book_reservation`, `review_book_reservation`, and `cancel_book_reservation` functions; no table, constraint, grant, policy, or migration change was needed. The functions lock copy rows, enforce role/ownership/status checks and change reservation and copy state in one transaction. Hosted two-client tests confirmed only one student can claim a specific copy. An unauthenticated REST request returned HTTP 401. Previously applied migration versions are recorded in `supabase_migrations.schema_migrations`; the latest cover migration's missing ledger row is documented above and must be reconciled before automated pushes. RLS is enabled on that metadata table as well.

Phase 9 reuses `create_book_loan` and `return_book_loan`. Hosted checks used separate authenticated clients to race for one approved pickup; exactly one loan succeeded. Duplicate loan and return attempts were rejected, students could read only their own loan rows, and returned loans remained in history. Reservation expiry is not automatic: an approved reservation remains pickup-ready until a later staff action. This limitation and the need to approve official loan rules are documented in the decision log.

Phase 10 dashboard/report totals are database counts. Borrowing reports return copy/title information, timestamps and status without student IDs. Administrator user search joins profiles to Auth email addresses only in server code using the server-only Secret key. No privileged key is used for database table access.

## Optional descriptions and private covers

Migration `20261207000100_book_description_cover_storage.sql` is additive and applied to the confirmed hosted project on `feature/book-description-cover-image`. It adds nullable `books.description` (maximum 4000 trimmed characters) and nullable `books.cover_image_path` (server-generated UUID/WebP path). Existing records and transaction relationships remain unchanged.

The migration created a private `book-covers` Storage bucket with a 2 MB JPEG/PNG/WebP limit. Browser clients receive no Storage mutation policies. Server actions authenticate and authorize staff, validate decoded image content with Sharp, normalize to WebP, and use the server-only Secret key for upload/removal. Catalog reads request five-minute signed URLs through the user's session; students can sign only active-book paths, while staff can read staff-visible records. Signed URLs are never stored in the database. Hosted upload/read/replacement/removal, RLS, constraints, and concurrent-update checks passed with disposable synthetic data. The Free-plan recovery limitation and protected logical snapshot are documented in `docs/BOOK_COVER_HOSTED_RELEASE_PLAN.md`.

## Provisional choices and pending rules

The physical-copy reservation target, one active request/approval per copy, request-to-reserved transition, and student cancellation of requested/approved requests are technical prototype assumptions, not official library policies. Status transitions and policy content must be confirmed by the library before operational use. Development uses synthetic records; hosted tests have left a clearly labeled synthetic policy test fixture in retired status. No real user data or official policy content was added.
