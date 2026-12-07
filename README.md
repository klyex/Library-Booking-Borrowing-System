# Library Book Reservation and Borrowing Management System

IT415 project using Next.js App Router, TypeScript, Tailwind CSS and ESLint. The deployed prototype includes Supabase authentication and role checks, student/librarian/administrator dashboards, catalog and copy management, reservations, borrowing and returns, administrator user/policy/report workflows, and a student AI assistant. The assistant provides Gemini-generated system-use guidance for supported questions and a verified FAQ fallback when needed. This guidance is separate from official library policy; no officially approved policy content is available, so official-rule questions receive a safe fallback. Reservation and transaction rules remain provisional prototype assumptions. Approved reservations do not expire automatically. Email invitations remain deferred until an approved email service is configured.

The approved proposal describes a web system where students search and reserve books and view loans, librarians manage copies and transactions, and administrators manage roles, policies, and reports. The Generative AI chatbot can explain verified system-use steps and answers questions about official library rules only from librarian-approved information. Proposed stack: Next.js, Supabase, Vercel, Git/GitHub, and a Generative AI API.

The proposal has three specific objectives: reduce average reservation task time by at least 50% during the original four-week pilot; record 100% of pilot borrowing and return transactions by the end of Week 10; and achieve at least 85% task completion during that pilot. It separately sets an 80% positive user-satisfaction metric. None has been measured. The proposed shorter evaluation remains pending instructor approval; these objectives and targets have not been changed.

## Users and main workflows

- **Student:** register and sign in, search/filter books, request or cancel a reservation, view reservation status and personal active/history borrowing records, and ask the AI assistant how to use the system.
- **Librarian:** manage books and physical copies, review reservations, record borrowing and returns, and monitor overdue records.
- **Administrator:** manage users and roles, create librarian accounts, manage versioned library-policy entries, and view database-based reports.

Every authenticated role can open **Account settings** from the profile menu to review its own display name, email and role and change its password. Password changes verify the current credential on the server and require signing in again; administrator-created temporary librarian accounts continue to use the separate replacement-password step before protected access.

The core transaction path is student reservation → librarian decision → pickup and loan entry → return and history. Role authorization is enforced server-side and by Supabase RLS. The six application tables are `users`, `books`, `book_copies`, `reservations`, `borrowings`, and `library_policies`; their relationships and constraints are described in [the schema](docs/DATABASE_SCHEMA.md). Synthetic records are for demonstration only.

The `feature/book-description-cover-image` work adds optional book descriptions and private, server-validated cover images. The additive database/Storage migration `20261207000100_book_description_cover_storage` has been applied to the confirmed development Supabase project and released to `main` at commit `71d9326223c6b816123d230344c54ee4c6bdf5e5`. The hosted SQL Editor did not retain a matching managed migration-ledger row; reconcile that metadata with the Supabase CLI before future automated migration pushes. The `book-covers` bucket is private; server-only cover mutations use `SUPABASE_SECRET_KEY`, and students receive short-lived signed URLs only for active catalog records.

## Deployment status

The production demonstration URL is https://library-booking-borrowing-system.vercel.app/. The latest production `main` commit is `3e31538`; GitHub reported Vercel deployment `FAPnp5YjQGbYBvztvVVFE9SyFxdE` completed in the personal `kyla13` Hobby project. Focused production cover, notification and logout checks used only synthetic accounts; see `docs/PROGRESS.md` and `docs/TEST_CASES.md` for evidence and limitations.

Production is available at [library-booking-borrowing-system.vercel.app](https://library-booking-borrowing-system.vercel.app) in the personal `kyla13` Vercel Hobby project. The logout hotfix application commit is `9ebdad032896e0c830221eb4dc3daf32859565ef`; the final main branch, including documentation-only evidence updates, is `83311f271a212ce81b939c2d1740204763747b00`. The automatic Vercel deployment for that final main commit is Ready: [3bZU6Emaduu9sHphUErtosJG7uRA](https://vercel.com/kyla13/library-booking-borrowing-system/3bZU6Emaduu9sHphUErtosJG7uRA). The hotfix is included and the repeatable `test:logout:browser` regression suite is documented. It uses the existing development Supabase project and synthetic demonstration data; it is not ready for real library or student records. The user reported manual role and module checks on 2026-11-29, including a failed mobile responsiveness test. See [actual software and user-reported checks](docs/TEST_CASES.md) and [progress](docs/PROGRESS.md).

In six chatbot retests reported by the user on 2026-11-29, reservation, cancellation, and return questions received Gemini-generated system-use guidance; due-date navigation received the verified FAQ fallback; borrowing duration received the official-policy fallback; and an unrelated question was refused. These outcomes are not official policy answers. User-reported manual results are attributed separately from automated checks in `docs/TEST_CASES.md`.

Start with [system requirements](docs/SYSTEM_REQUIREMENTS.md), [implementation plan](docs/IMPLEMENTATION_PLAN.md), and [pending decisions](docs/DECISION_LOG.md). [Workflow](docs/SYSTEM_WORKFLOW.md), [database design](docs/DATABASE_SCHEMA.md), [test cases](docs/TEST_CASES.md), [progress](docs/PROGRESS.md), and [AI development log](docs/AI_DEVELOPMENT_LOG.md) support future work. The [feasibility assessment](docs/FEASIBILITY_ASSESSMENT.md) explains risks and schedule uncertainty.

## Local setup

Requires Node.js 20.9 or newer and npm. From the project root:

```bash
npm install
npm run dev
```

Before using the app, create `.env.local` from `.env.example` and replace the Supabase URL and **publishable** key with values from the existing `library-booking-development` project. The template contains placeholders only, and `.env.local` is ignored by Git. Keep these values out of chat and source files.

On Windows PowerShell, create the local file with:

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

`NEXT_PUBLIC_SITE_URL` defaults to `http://localhost:3000` for local confirmation links. Set the matching URL in Supabase Auth's allowed redirect URLs when email confirmation is enabled. Administrator-managed librarian creation, password-flag updates, and the retained email invitation action require a Supabase **Secret key** in `SUPABASE_SECRET_KEY` in `.env.local`. The AI assistant uses the optional server-only `GEMINI_API_KEY` and requires `GEMINI_FREE_TIER_CONFIRMED=yes` after confirming the provider project is on Free tier with billing disabled. The dedicated `library-booking-ai` project is configured for Free tier; official pricing currently lists standard text input/output for `gemini-3.5-flash-lite` as Free tier. No billing is enabled. The chatbot sends only the bounded question and a relevant system-use FAQ or approved official policy excerpt, never account identifiers, credentials, profiles, or transaction records. If Gemini is unavailable, verified system-use questions receive the fixed FAQ answer. System-use guidance is not library policy; without approved official policy content, official-rule questions refer students to staff. Free-tier requests may be used to improve Google's products. Never use a `NEXT_PUBLIC_` prefix, paste keys into source, logs or chat, or commit them.

Open http://localhost:3000. To check the project:

```bash
npm run lint
npx tsc --noEmit
npm run test:db
npm run test:auth
npm run test:logout:browser
npm run test:auth-email-limits
npm run test:catalog:access
npm run test:catalog:browser
npm run test:reservations:access
npm run test:reservations:browser
npm run test:borrowings:access
npm run test:borrowings:browser
npm run test:administrator:access
npm run test:administrator:browser
npm run test:assistant:core
npm run test:assistant:browser
npm run test:interface:accessibility
npm run test:assistant:live
npm run build
```

Administrator browser checks use `PHASE10_TEST_BASE_URL` when the local app is not on port 3000. They require the local server and existing synthetic accounts in ignored `.env.local`. They verify admin-only account/policy workflows, report filters, dashboard totals, role denial and mobile layout; they use synthetic data only. `npm run test:administrator:access` checks hosted role, suspension, last-active-admin and policy boundaries. A clearly labeled synthetic policy test record is retained in retired status.

`npm run test:auth` is a hosted check for the three approved disposable `@example.test` accounts. Their passwords are kept only in ignored `.env.local`; the script never prints credentials or tokens. `npm run test:auth-email-limits` makes one synthetic sign-up request and one password-recovery request. It requires `RUN_SYNTHETIC_EMAIL_LIMIT_TESTS=yes`, may create an unconfirmed synthetic user if Auth accepts the address, and prints only error codes and non-secret outcomes.

`npm run test:assistant:core` runs isolated guard/filter/rate-limit tests. `npm run test:assistant:browser` requires the local app and synthetic accounts; it checks route access and uses a clearly labeled mocked answer for the visual chat workflow. `npm run test:interface:accessibility` requires the local app and synthetic accounts; it checks public and role pages at desktop/mobile widths, labels, navigation names, landmarks, horizontal overflow and keyboard focus indicators. `npm run test:assistant:live` makes one real Gemini API request using only a short in-memory synthetic fixture. It was run successfully with the team's confirmed Free-tier key; do not rerun unnecessarily because live requests use quota. The script withholds response text and never uses real library or student data. Free-tier content may be used to improve Google's products.

`npm run test:catalog:access` verifies hosted catalog and inventory permissions using the synthetic accounts. It creates and deletes only clearly labeled synthetic test rows. `npm run test:catalog:browser` walks through the catalog and inventory interface in headless Google Chrome; start `npm run dev` first and set `PHASE7_TEST_BASE_URL` if the app uses a different local port. The browser test uses the same synthetic accounts, removes its own temporary records, and never prints credentials. Do not run either test against real library data.

The proposal requires secure registration and login, administrator role management, and librarian/administrator management functions; it does **not** require email-based staff invitations. Students self-register with the student role. Only a verified administrator can create a librarian account through the server-only Supabase Auth Admin API. The generated temporary password is shown once to that administrator, and the librarian must prove it and replace it before protected pages open. This prototype confirms only that administrator-created Auth account; it does not turn off global email confirmation. The real-library identity check and private credential handoff still need library approval.

The existing project's default Supabase email service remains enabled with global email confirmation on and custom SMTP off. Supabase documents that the default service sends only to organization team addresses and currently allows two Auth emails per hour project-wide while confirmation is on ([hosted email-flow limits](https://supabase.com/docs/guides/auth/testing-auth-flows), [password email requirements](https://supabase.com/docs/guides/auth/passwords)). Those limits apply to student registration confirmations and password-recovery messages too. In hosted synthetic checks, the `.example.test` registration attempt returned `email_address_invalid`; password recovery returned `over_email_send_rate_limit`. No email delivery was verified, and no recovery screen is implemented yet. A real non-team mailbox cannot receive student confirmation or recovery mail until the team configures an approved provider. No SMTP service was configured. See the actual evidence in [TEST_CASES](docs/TEST_CASES.md) and [PROGRESS](docs/PROGRESS.md).

Protected pages check the authenticated user, active account status and `public.users` role on the server, while the database enforces RLS and protected role changes. Development uses synthetic data. The six-table schema and permission/transaction migrations are versioned in `supabase/migrations/`; isolated database checks run with `npm run test:db`. Staff enter due dates; no official duration, fine, schedule, or other library rule is assumed. The chatbot sends no student profile, identifier, credential, or transaction history to Gemini and cannot change system records. Production system-use answers have been checked with Gemini and the FAQ fallback; official-policy questions still use the safe staff fallback. See the separate evidence in `docs/TEST_CASES.md`.

## Verification commands

### Latest cover and notification release (2026-12-08)

The approved book-cover preview, Add Book reset, description counter and shared notification refinements are released in `main` commit `3e31538`. Run `npm run test:cover:browser` with the production server running to repeat the focused desktop/mobile browser checks. Production evidence and screenshots are recorded in `docs/PROGRESS.md` and `docs/TEST_CASES.md`; local screenshots remain under ignored `tmp/book-cover-notification-refinement/`.

The Add/Edit forms enforce descriptions up to 2,000 characters with a live counter. The existing database constraint remains 4,000 characters because no schema migration was authorized; direct database clients are not subject to the UI limit.

Run database, authentication, catalog, reservation, borrowing and administrator checks with the commands above. Browser walkthroughs require the local development server and existing synthetic accounts in `.env.local`. If port 3000 is busy, use another port and set the matching `PHASE7_TEST_BASE_URL`, `PHASE8_TEST_BASE_URL`, `PHASE9_TEST_BASE_URL`, or `PHASE10_TEST_BASE_URL` before running its browser command. Test scripts use only synthetic records; administrator policy fixtures are retained retired. Never print or commit environment credentials.

If the Node test runner intermittently reports `AuthRetryableFetchError: fetch failed` while running the Phase 9 browser workflow, repeat it with the canonical localhost origin and IPv4-first DNS order (a test-environment workaround, not an application setting):

```powershell
$env:PHASE9_TEST_BASE_URL = "http://localhost:3000"
$env:NODE_OPTIONS = "--dns-result-order=ipv4first"
node scripts/test-borrowing-browser.mjs
```

## Team Git workflow

The local repository has `main` for stable work and `dev` for integration, both connected to the confirmed private GitHub repository. Use `feature/<short-task>` branches for individual tasks. Open a pull request from each feature branch to `dev`, request a teammate review, and merge tested changes. Promote reviewed, integrated work from `dev` to `main` when it is ready. Keep commits small and describe their actual changes.

The repository slug is `Library-Booking-Borrowing-System`. The `references/` folder is excluded because the submitted proposal contains student names. Do not upload those source documents unless the team has reviewed them and approved their inclusion.

## Academic submission drafts

- [Final technical report](submission/FINAL_TECHNICAL_REPORT.md)
- [Presentation script](submission/PRESENTATION_SCRIPT.md)
- [Instructor demonstration guide](submission/INSTRUCTOR_DEMONSTRATION_GUIDE.md)
- [Final submission checklist](submission/FINAL_SUBMISSION_CHECKLIST.md)
- [Official project-scope submission draft](submission/OFFICIAL_PROJECT_SCOPE_SUBMISSION_DRAFT.md)

The scope form and presentation still require the team's manual completion and course submission. The AI development log contains Codex records; no genuine ChatGPT interaction was found in the available project evidence.
