# Final Technical Report

**Status:** Prototype implementation and software verification are documented. This report does not claim an approved pilot, UAT, satisfaction results, official library rules, or instructor/teammate review.

## System overview and architecture

The deployed application uses Next.js App Router for responsive browser pages and server-side operations. Supabase Auth handles identity; Supabase PostgreSQL stores the six application tables; database constraints, protected functions, explicit grants, and RLS enforce role and ownership rules. Vercel hosts the app and GitHub stores its source and commit history. A server-only Gemini route can answer only from retrieved approved/official policy text and has no transaction tools. The live production assistant falls back to staff referral because no approved official policy content is available.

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

The assistant evidence is separated: mocked/browser tests checked interface and guard behavior; one live Gemini request used a synthetic demonstration-policy fixture in Phase 11; the deployed production assistant was observed returning its safe fallback. No live production model call or official-policy answer is claimed. These software tests do not constitute human UAT or user feedback.

## Requirements traceability

| Requirement source | Requirement | Implementation/evidence | Status or limitation |
|---|---|---|---|
| Proposal | Student, librarian, administrator workflows; catalog, reservation, borrowing/return, due dates/history, admin management, AI assistant | Role pages and module tests; see `TEST_CASES.md` and `PROGRESS.md` | Implemented and tested as prototype with synthetic data. |
| Proposal | Three specific evaluation objectives and separate satisfaction metric | Original objectives preserved in `docs/PROPOSED_EVALUATION_REVISION.md`; blank forms in `docs/EVALUATION_INSTRUMENTS.md` | Targets and outcomes unmeasured; four-week pilot remains official pending instructor approval. |
| Final guide | Auth, at least three related tables, role access control, frontend CRUD, proposal features, responsive states, deployment, env-aware README | Six-table schema, Auth/RLS, role/module tests, Vercel deployment, README | Prototype evidence recorded; email delivery and official library rules remain limitations. |
| Final guide | At least six actual AI prompt records, including scaffolding, frontend, backend/database, debugging/refactoring; prompt, purpose, tool, evaluation, changes; ChatGPT plus Codex or Claude Code | [`AI_DEVELOPMENT_LOG.md`](../docs/AI_DEVELOPMENT_LOG.md) contains actual Codex phase records | No ChatGPT prompt is documented in the current log. Team must verify/add only genuine ChatGPT evidence before claiming the full tool requirement. |
| Final guide | GitHub repository and meaningful commit history; live deployment | GitHub repository and deployed URL below; project history available in GitHub | Repository is private; instructor access must be granted by owner. |
| Final guide | Pre-recorded video in the specified order; Official Project Scope Submission | Drafts in `PRESENTATION_SCRIPT.md` and `OFFICIAL_PROJECT_SCOPE_SUBMISSION_DRAFT.md` | Recording and official form submission remain manual/pending. No duration specified in the provided guide. |

## Known limitations

- The four-week pilot, baseline, 100% transaction evaluation, 85% task-completion result, UAT, and separate 80% satisfaction metric have not been evaluated.
- Instructor approval of the proposed shorter evaluation is pending; actual academic dates and library permissions must be confirmed.
- Supabase email confirmation/recovery to non-team addresses was not verified; SMTP remains deferred. Use existing pre-confirmed synthetic demo accounts.
- No official policies are loaded; the AI assistant uses a safe fallback. Reservation expiry is not automatic, and due dates are staff-entered.
- The private repository requires the owner to grant instructor access. Account credentials must be shared privately for a demonstration and kept out of documentation/video.

## Project links

- Repository: [https://github.com/klyex/Library-Booking-Borrowing-System](https://github.com/klyex/Library-Booking-Borrowing-System) (private)
- Live app: [https://library-booking-borrowing-system.vercel.app](https://library-booking-borrowing-system.vercel.app)
