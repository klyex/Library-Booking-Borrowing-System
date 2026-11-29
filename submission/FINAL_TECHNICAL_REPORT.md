# Final Technical Report

**Status:** Prototype implementation and software verification are documented. This report does not claim an approved pilot, UAT, satisfaction results, official library rules, or instructor/teammate review.

## System overview and architecture

The deployed application uses Next.js App Router for browser pages and server-side operations. Supabase Auth handles identity; Supabase PostgreSQL stores six application tables; database constraints, protected functions, explicit grants, and RLS enforce role and ownership rules. Vercel hosts the app and GitHub stores its source and commit history. The server-only Gemini assistant can provide verified system-use guidance from a small code-based FAQ, but it has no transaction tools. Official-rule questions require approved policy text; none is loaded, so these questions receive a staff-referral fallback.

## Database relationships

| Table | Relationship and purpose |
|---|---|
| `users` | One profile per Supabase Auth identity; holds application role/status. |
| `books` | Parent title for physical copies. |
| `book_copies` | Each copy belongs to one book and has a unique identifier/status. |
| `reservations` | Links a student to a physical copy and tracks the request/review history. |
| `borrowings` | Links student, physical copy, and optional reservation/staff records; preserves return history. |
| `library_policies` | Versioned policy content with creator/approver and provisional/official classification. |

Foreign keys preserve references and transaction history. See [`DATABASE_SCHEMA.md`](../docs/DATABASE_SCHEMA.md) and versioned migrations in `supabase/migrations/`.

## Roles, workflow, and implemented features

- **Student:** register/login, search/filter the catalog, reserve books, view own reservation and borrowing records, see due/overdue status, and use the policy assistant.
- **Librarian:** manage titles/copies, review reservations, record borrowing/returns, and inspect overdue records.
- **Administrator:** manage users/roles/status, create staff accounts through a server-authorized flow, manage versioned policies, and view database-backed reports.

Reservation, approval, pickup/loan, return, status, and history behavior is described in [`SYSTEM_WORKFLOW.md`](../docs/SYSTEM_WORKFLOW.md). Configurable library rules remain provisional; no official duration, penalty, eligibility, or reservation-expiration policy is asserted.

## Security measures

- Server-side session and role checks plus protected routes/actions.
- RLS, explicit API grants, foreign keys, constraints, and atomic transaction functions.
- Students are restricted to their own records; role changes and staff creation require trusted administrator authorization.
- Historical borrowing/return records are retained.
- Secrets remain server-side and out of tracked files; development/test data is synthetic.
- The chatbot receives no student identifiers, profiles, credentials, or transaction history and cannot mutate system records.

## Verification evidence

The dated evidence and exact limitations are in [`TEST_CASES.md`](../docs/TEST_CASES.md) and [`PROGRESS.md`](../docs/PROGRESS.md). Phase 13 records production Ready status, synthetic account role/session and module workflow checks, browser suites, responsive checks, regression, lint, TypeScript, build, and a production secret scan. Hosted module checks recorded: catalog 12 cases, reservations 5, borrowing/return 8, administrator 9, assistant 8; isolated database tests covered 15 groups.

Automated evidence is detailed in [`TEST_CASES.md`](../docs/TEST_CASES.md). It includes mocked and browser checks, one earlier live Gemini request using a synthetic demonstration-policy fixture, and production live Gemini requests for system-use questions. These sources are reported separately. On 2026-11-29 the user also reported personally retesting the deployed chatbot: reservation, cancellation, and return guidance were Gemini-generated; due-date navigation used the FAQ fallback; borrowing duration received the official-policy fallback; an unrelated question was refused. The user reported manual testing across the three roles and core modules on the same date. These user-reported checks are not formal UAT, a pilot, or satisfaction feedback.

## Requirements traceability

| Requirement source | Requirement | Implementation/evidence | Status or limitation |
|---|---|---|---|
| Proposal | Student, librarian, administrator workflows; catalog, reservation, borrowing/return, due dates/history, admin management, AI assistant | Role pages and module tests; see `TEST_CASES.md` and `PROGRESS.md` | Implemented and tested as prototype with synthetic data. |
| Proposal | Three specific evaluation objectives and separate satisfaction metric | Original objectives preserved in `docs/PROPOSED_EVALUATION_REVISION.md`; blank forms in `docs/EVALUATION_INSTRUMENTS.md` | Targets and outcomes unmeasured; four-week pilot remains official pending instructor approval. |
| Final guide | Auth, at least three related tables, role access control, frontend CRUD, proposal features, responsive states, deployment, env-aware README | Six-table schema, Auth/RLS, role/module tests, Vercel deployment, README | Prototype evidence recorded; email delivery and official library rules remain limitations. |
| Final guide | At least six actual AI prompt records, including scaffolding, frontend, backend/database, debugging/refactoring; prompt, purpose, tool, evaluation, changes; ChatGPT plus Codex or Claude Code | [`AI_DEVELOPMENT_LOG.md`](../docs/AI_DEVELOPMENT_LOG.md) contains actual Codex phase records | No ChatGPT prompt is documented in the current log. Team must verify/add only genuine ChatGPT evidence before claiming the full tool requirement. |
| Final guide | GitHub repository and meaningful commit history; live deployment | GitHub repository and deployed URL below; project history available in GitHub | Repository is private; instructor access must be granted by owner. |
| Final guide | Pre-recorded video in the specified order; Official Project Scope Submission | Drafts in `PRESENTATION_SCRIPT.md` and `OFFICIAL_PROJECT_SCOPE_SUBMISSION_DRAFT.md` | Recording and official form submission remain manual/pending. No duration specified in the provided guide. |

## User-reported final manual checks

On 2026-11-29 the user reported successful role authentication, catalog search/filtering, book/copy CRUD, reservation submission/approval/cancellation/rejection, borrowing/returns/due dates/history, availability updates, administrator dashboard/reports, librarian creation/suspension updates, library-policy create/edit/prototype-approval/retirement, browser access restrictions, empty registration validation, and overdue empty-state verification. The user reported the manual mobile responsiveness test failed; the device, browser, viewport, page, and failure details were not supplied. See [`TEST_CASES.md`](../docs/TEST_CASES.md) for attribution and the chatbot retest outcomes. This report does not claim independent observation or formal evaluation.

## Known limitations

- The four-week pilot, baseline, 100% transaction evaluation, 85% task-completion result, UAT, and separate 80% satisfaction metric have not been evaluated.
- Instructor approval of the proposed shorter evaluation is pending; actual academic dates and library permissions must be confirmed.
- Supabase email confirmation/recovery to non-team addresses was not verified; SMTP remains deferred. Use existing pre-confirmed synthetic demo accounts.
- No official policies are loaded; official-rule questions use a safe fallback. System-use questions can receive Gemini guidance or the verified FAQ fallback. Reservation expiry is not automatic, and due dates are staff-entered.
- The user reported a failed manual mobile-responsiveness check on 2026-11-29. The reproduction context is missing and should be recorded before diagnosing it; prior automated responsive checks do not override this report.
- The private repository requires the owner to grant instructor access. Account credentials must be shared privately for a demonstration and kept out of documentation/video.

## Project links

- Repository: [https://github.com/klyex/Library-Booking-Borrowing-System](https://github.com/klyex/Library-Booking-Borrowing-System) (private)
- Live app: [https://library-booking-borrowing-system.vercel.app](https://library-booking-borrowing-system.vercel.app)
