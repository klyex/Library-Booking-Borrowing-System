# Database schema and security

Phase 4 implementation is recorded in `supabase/migrations/20261128233000_initial_library_schema.sql`. The Phase 5 Auth profile-trigger update is `supabase/migrations/20261128235900_auth_student_profile_metadata.sql`. Both were applied to the verified `library-booking-development` project and recorded in `supabase_migrations.schema_migrations`. Supabase Auth identities remain in `auth.users`; the application profile table is `public.users`.

## Tables and relationships

| Table | Main data | Relationships and purpose |
|---|---|---|
| `users` | Auth ID, role, optional display name, timestamps | One profile per Auth identity. A database trigger creates each profile with the `student` default and may copy a short display name. Client metadata cannot assign a role. Staff roles can be changed only by the protected administrator function. |
| `books` | Title, author, category, active flag, timestamps | Searchable book record. `is_active` supports hiding a book without deleting its history. |
| `book_copies` | Book ID, unique copy code, status, timestamps | Each physical copy belongs to one book. |
| `reservations` | Student ID, copy ID, status, request/review/cancel timestamps | A reservation targets a physical copy as a provisional prototype choice. Records are retained. |
| `borrowings` | Student ID, copy ID, optional reservation ID, staff IDs, borrowed/due/return timestamps | A returned loan remains in history; routine client updates and deletes are denied. |
| `library_policies` | Title, content, version, draft/approved/retired status, creator/approver IDs and timestamps | Only approved content is visible to students. Editing approved content returns it to draft until a librarian or administrator approves it again. |

Key links use foreign keys. Referenced books, copies, users, reservations, and policy authors cannot be deleted while records depend on them. Deleting an Auth identity can remove an unused profile, but transaction or policy references block deletion. No student email or personal student number is copied into the profile table.

## Integrity rules and protected operations

- Copy codes are unique; dates and status values are checked.
- Partial unique indexes allow at most one requested/approved reservation per copy and one active borrowing per copy. A duplicate active student/copy request is also blocked.
- Reservation, approval, cancellation, loan, return, copy availability, role assignment, and policy approval changes use database functions. These functions check caller role and record ownership, lock the copy row before transaction changes, and update related records in one database transaction.
- A student may request an available copy and cancel their own requested or approved reservation. This cancellation behavior is provisional and requires library confirmation before real use.
- Librarians and administrators may approve/decline requests, record loans and returns, and mark an available copy unavailable. Due dates are supplied by staff; the schema does not hard-code loan duration, limits, expiry, renewal, or penalties.
- Borrowing/return rows have no client `UPDATE` or `DELETE` grant. Return functions add the return timestamp and staff ID. Foreign keys protect transaction references.
- Profile roles are not client-updatable. `admin_set_user_role` requires an existing administrator and prevents self-role changes. The first administrator still needs a controlled one-time bootstrap in the development project before staff invitations can be tested.

## Row Level Security and grants

RLS is enabled on all six tables. The migration revokes table access from `PUBLIC`, `anon`, and `authenticated`, then grants only needed access to `authenticated`. There is no anonymous catalog grant. Students can read only their own profile, reservations, and borrowings; librarians and administrators can read operational records. Authenticated users can see active catalog entries and approved policy content. Staff can manage catalog and policy drafts through constrained grants and RLS.

Phase 7 migration `20261129000100_staff_book_copy_code_updates` adds one staff-only update policy for `book_copies.copy_code` and the matching column grant. The unique constraint continues to prevent duplicate copy identifiers. Client roles cannot update copy status directly; status changes still use the existing role-checked function. The hosted development project has 15 policies after this additive migration; the other existing RLS policies and grants remain in place.

Phase 9 migration `20261129000200_validate_loan_student_role` replaces the protected loan function to require an existing `student` profile for the borrower and a due date after database loan time. It retains the transaction locks, approved-reservation checks, atomic borrowing/copy/reservation updates, and authenticated-only function grant. It adds no table or RLS policy and does not change table grants. Hosted transaction tests verified the student-role rejection, due-date validation, atomic copy/status updates and duplicate prevention.

Automatic Data API grants are disabled for this project, so every table grant is explicit in the migration. `public` schema object creation is revoked from client roles. Function execution is revoked from `PUBLIC` and `anon`; only approved authenticated operations are granted. A Supabase Secret key is used only by the server-side Auth invitation action, after it checks the administrator's authenticated database profile. It is not used for table queries, must never reach the browser, and is not configured in the current workspace. Database table access continues through the user's publishable-key session and RLS.

Phase 4 hosted verification confirmed all six application tables had RLS enabled, 14 policies and the required indexes, no table grants for `anon`, and the reservation function executable by `authenticated` but not `anon`. Phase 7 added one staff-only copy-code update policy, bringing the hosted count to 15. Phase 8 reuses the existing `request_book_reservation`, `review_book_reservation`, and `cancel_book_reservation` functions; no table, constraint, grant, policy, or migration change was needed. The functions lock copy rows, enforce role/ownership/status checks and change reservation and copy state in one transaction. Hosted two-client tests confirmed only one student can claim a specific copy. An unauthenticated REST request returned HTTP 401. Applied migration versions are recorded in `supabase_migrations.schema_migrations`; RLS is enabled on that metadata table as well.

Phase 9 reuses `create_book_loan` and `return_book_loan`. Hosted checks used separate authenticated clients to race for one approved pickup; exactly one loan succeeded. Duplicate loan and return attempts were rejected, students could read only their own loan rows, and returned loans remained in history. Reservation expiry is not automatic: an approved reservation remains pickup-ready until a later staff action. This limitation and the need to approve official loan rules are documented in the decision log.

## Provisional choices and pending rules

The physical-copy reservation target, one active request/approval per copy, request-to-reserved transition, and student cancellation of requested/approved requests are technical prototype assumptions, not official library policies. Status transitions and policy content must be confirmed by the library before operational use. The migration creates no policy content, real user data, or synthetic remote rows. Local tests use clearly synthetic records only.
