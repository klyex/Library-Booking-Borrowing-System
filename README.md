# Library Book Reservation and Borrowing Management System

IT415 project using Next.js App Router, TypeScript, Tailwind CSS and ESLint. The prototype includes Supabase authentication and server-checked roles, responsive student/librarian/administrator dashboards, the catalog/inventory, reservations, borrowing/returns, administrator user/policy/report workflows, and a student AI assistant. The assistant gives verified instructions for using existing system screens; these instructions are not library policies. Answers about official rules require approved official policy content. Phase 12 integration and responsive/accessibility checks are recorded in [test cases and deployment readiness](docs/TEST_CASES.md). Reservation and transaction rules remain provisional prototype assumptions, not official library policies. Approved reservations do not expire automatically. Email invitations remain deferred until an approved email service is configured.

The approved proposal describes a web system where students search and reserve books and view loans, librarians manage copies and transactions, and administrators manage roles, policies, and reports. The Generative AI chatbot can explain verified system-use steps and answers questions about official library rules only from librarian-approved information. Proposed stack: Next.js, Supabase, Vercel, Git/GitHub, and a Generative AI API.

## Deployment status

Phase 13 production deployment is available at [library-booking-borrowing-system.vercel.app](https://library-booking-borrowing-system.vercel.app). It uses the Vercel Hobby project in the `kyla13` scope and the existing `library-booking-development` Supabase project. The database contains synthetic demonstration catalog records only; it is not ready for real library or student records. Supabase email confirmation/recovery delivery remains unavailable without approved SMTP. No official library policies or pilot results are claimed. See [deployment readiness](docs/TEST_CASES.md) and [Phase 13 progress](docs/PROGRESS.md).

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
Copy-Item .env.example .env.local
```

`NEXT_PUBLIC_SITE_URL` defaults to `http://localhost:3000` for local confirmation links. Set the matching URL in Supabase Auth's allowed redirect URLs when email confirmation is enabled. Administrator-managed librarian creation, password-flag updates, and the retained email invitation action require a Supabase **Secret key** in `SUPABASE_SECRET_KEY` in `.env.local`. The AI assistant uses the optional server-only `GEMINI_API_KEY` and requires `GEMINI_FREE_TIER_CONFIRMED=yes` after confirming the provider project is on Free tier with billing disabled. The dedicated `library-booking-ai` project is configured for Free tier; official pricing currently lists standard text input/output for `gemini-3.5-flash-lite` as Free tier. No billing is enabled. The chatbot sends only the bounded question and a relevant system-use FAQ or approved official policy excerpt, never account identifiers, credentials, profiles, or transaction records. If Gemini is unavailable, verified system-use questions receive the fixed FAQ answer. System-use guidance is not library policy; without approved official policy content, official-rule questions refer students to staff. Free-tier requests may be used to improve Google's products. Never use a `NEXT_PUBLIC_` prefix, paste keys into source, logs or chat, or commit them.

Open http://localhost:3000. To check the project:

```bash
npm run lint
npx tsc --noEmit
npm run test:db
npm run test:auth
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

Protected pages check the authenticated user, active account status and `public.users` role on the server, while the database continues enforcing RLS and protected role changes. The profile trigger ignores client-supplied roles. Development uses synthetic data. The six-table schema and additive permission/transaction migrations are versioned in `supabase/migrations/`; isolated database checks run with `npm run test:db`. Staff enter loan deadlines; no official borrowing duration, renewal, fine or payment rule is assumed. Administrators can manage user roles/status and versioned policy records, and view database-backed reports. Only explicitly library-approved policy content may be marked official; chatbot answers require both approved status and official classification. No official policy content is supplied yet, so the assistant returns a safe fallback until approved content and an authorized provider key exist. The test suite separates mocked interface tests from a live provider test.

## Verification commands

Run database, authentication, catalog, reservation, borrowing and administrator checks with the commands above. Browser walkthroughs require the local development server and existing synthetic accounts in `.env.local`. If port 3000 is busy, use another port and set the matching `PHASE7_TEST_BASE_URL`, `PHASE8_TEST_BASE_URL`, `PHASE9_TEST_BASE_URL`, or `PHASE10_TEST_BASE_URL` before running its browser command. Test scripts use only synthetic records; administrator policy fixtures are retained retired. Never print or commit environment credentials.

## Team Git workflow

The local repository has `main` for stable work and `dev` for integration, both connected to the confirmed private GitHub repository. Use `feature/<short-task>` branches for individual tasks. Open a pull request from each feature branch to `dev`, request a teammate review, and merge tested changes. Promote reviewed, integrated work from `dev` to `main` when it is ready. Keep commits small and describe their actual changes.

The repository slug is `Library-Booking-Borrowing-System`. The `references/` folder is excluded because the submitted proposal contains student names. Do not upload those source documents unless the team has reviewed them and approved their inclusion.
