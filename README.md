# Library Book Reservation and Borrowing Management System

A web application for students to search and reserve books and view their borrowing records, and for library staff to manage inventory and transactions. The student AI assistant is limited to librarian-approved library information. This deployed version is a demonstration prototype using synthetic catalog records; it is not ready for real student records or operation under official library rules.

## Project objectives

The submitted proposal has one general objective and **three specific objectives**:

1. Reduce the average time to check availability and submit a reservation by at least **50%** against the observed manual process during a **four-week pilot**.
2. Digitally record **100%** of borrowing and return transactions processed through the pilot system by the end of **Week 10**.
3. Achieve at least **85%** successful task completion among participating students and librarians during the four-week pilot.

The proposal also defines a separate success metric of at least **80% positive user-satisfaction feedback**. None of these outcomes has been measured. The team's proposed replacement of the four-week pilot with short-term functional testing and UAT is pending instructor approval. See [the separate proposal draft](docs/PROPOSED_EVALUATION_REVISION.md) and [blank evaluation forms](docs/EVALUATION_INSTRUMENTS.md).

## Users and features

- **Student:** self-registration, book search and filters, book details and copy availability, reservations and status, active borrowings, due dates, borrowing history, and the library AI assistant.
- **Librarian:** book and physical-copy inventory, reservation review, pickup/borrowing records, returns, and overdue records.
- **Administrator:** user and role management, secure librarian-account creation, library-policy version management, and basic database-backed reports.

Email reminders, downloadable reports, and personalized recommendations are optional and deferred. Reservation expiry is not automatic. Staff enter due dates; reservation and borrowing rules in the prototype are provisional technical decisions, not official library policies.

## Team information

The submitted proposal describes a three-member team with these roles: Project Lead and System Analyst; Full-Stack Developer; UI/UX Designer and Quality Assurance Tester. Its title page lists two proponents while the team section describes three members. Confirm the complete roster and role assignments before submission. Names from the reference document are not republished here, and no role-to-person assignment is inferred.

## Technology and architecture

- Next.js App Router, TypeScript, Tailwind CSS, ESLint
- Supabase PostgreSQL, Auth, and Row Level Security
- Vercel deployment
- Git and GitHub
- Generative AI API; the prototype uses Gemini through a server-only route, subject to Free-tier limits

Users access the Next.js application in a web browser. Next.js server operations authenticate requests and use the signed-in user's Supabase session; PostgreSQL constraints, protected functions, grants, and RLS enforce data access. The AI route sends only bounded library questions and eligible approved policy excerpts to Gemini. It sends no student profile, identifier, credential, or borrowing/reservation history. Since no officially approved policy content is available, the deployed assistant uses a safe staff-referral fallback. See [database design](docs/DATABASE_SCHEMA.md) and [system workflow](docs/SYSTEM_WORKFLOW.md).

## Database structure

The six application tables are `users`, `books`, `book_copies`, `reservations`, `borrowings`, and `library_policies`. Supabase Auth identities are separate. Profiles link to Auth users; copies link to titles; reservations and loans link students to copies; loans can reference reservations and staff; policy versions record their creator/approver. Foreign keys and protected operations preserve transaction history. See [database schema and security](docs/DATABASE_SCHEMA.md).

## Local setup

Requires Node.js 20.9 or newer and npm. From the repository root:

```bash
npm install
npm run dev
```

Create `.env.local` only if it does not already exist, so you do not overwrite local credentials. On Windows PowerShell:

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

On macOS/Linux:

```bash
test -e .env.local || cp .env.example .env.local
```

Replace placeholder values in the ignored `.env.local` file using the existing project configuration. Never paste values into Git, source, screenshots, logs, or chat.

| Variable | Use |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (browser-visible) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key (browser-visible) |
| `NEXT_PUBLIC_SITE_URL` | Local or deployed application base URL |
| `SUPABASE_SECRET_KEY` | Server-only Auth Admin operations; never expose to browser |
| `GEMINI_API_KEY` | Optional server-only AI provider key |
| `GEMINI_FREE_TIER_CONFIRMED` | Set to `yes` only after confirming the provider project is Free tier and billing is off |

`PHASE5_*` environment names in `.env.example` support disposable synthetic tests only. Do not add their passwords to deployment settings. Use the existing synthetic accounts through the secure team-held local environment.

## Verification summary

Recorded software evidence is in [test cases and deployment readiness](docs/TEST_CASES.md) and [progress](docs/PROGRESS.md). The documented checks include isolated database/RLS tests, hosted role and transaction checks, browser workflows for all three roles, responsive/accessibility checks, lint, TypeScript, production build, and production deployment verification. Phase 13 reported hosted suites passing with synthetic accounts: catalog (12 checks), reservations (5), borrowing/return (8), administrator (9), and assistant (8); a 15-group isolated database suite also passed. These are software checks, not human UAT.

The assistant has mock/browser checks and one separate successful live Gemini request using only a synthetic demonstration-policy fixture. No live model call was made for production verification. The production assistant returned its safe fallback because approved official policies are absent. No human UAT, pilot, baseline, satisfaction result, or instructor approval is claimed.

Run standard checks locally:

```bash
npm run lint
npx tsc --noEmit
npm run test:db
npm run build
```

The complete synthetic hosted/browser suite and required environment are documented in `docs/TEST_CASES.md`. Some browser suites require the local app and role-specific synthetic credentials in ignored `.env.local`. Avoid unnecessary live Gemini requests because they consume free-tier quota.

The course guide asks teams to use ChatGPT plus Codex or Claude Code. The current prompt log documents Codex interactions but contains no verified ChatGPT prompt record. The team must add genuine ChatGPT evidence if it exists, or complete and document an actual ChatGPT task before claiming that part of the requirement is met.

## Links

- GitHub repository: [klyex/Library-Booking-Borrowing-System](https://github.com/klyex/Library-Booking-Borrowing-System) (private; instructor access must be granted by the repository owner).
- Live demonstration: [library-booking-borrowing-system.vercel.app](https://library-booking-borrowing-system.vercel.app).

## Known limitations

- The Supabase project and records are for development/demo use and contain synthetic data only.
- No officially approved library policies are loaded; the AI assistant safely refers users to staff.
- Default Supabase email service did not demonstrate student confirmation or password-recovery delivery to external addresses. SMTP remains deferred; use only the existing synthetic accounts for the demonstration.
- Reservation expiry is not automatic; library procedures, participant permission, and account eligibility are not confirmed.
- The four-week pilot and original evaluation targets remain official until instructor approval. No baseline, UAT, pilot transactions, or user-satisfaction data has been collected.
- Downloadable reports and other proposal-identified optional features remain deferred.

## Project documentation

Start with [system requirements](docs/SYSTEM_REQUIREMENTS.md), [implementation plan](docs/IMPLEMENTATION_PLAN.md), [workflow](docs/SYSTEM_WORKFLOW.md), [database schema](docs/DATABASE_SCHEMA.md), [test cases](docs/TEST_CASES.md), [progress](docs/PROGRESS.md), [decisions](docs/DECISION_LOG.md), [AI-assisted development log](docs/AI_DEVELOPMENT_LOG.md), and [feasibility assessment](docs/FEASIBILITY_ASSESSMENT.md). Academic submission drafts and the presentation/demo guides are under [`submission/`](submission/).

The submitted proposal and course reference documents contain personal/reference information and remain excluded from Git. Preserve the original files; do not upload them to the repository.
