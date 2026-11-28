# Library Book Reservation and Borrowing Management System

IT415 project using Next.js App Router, TypeScript, Tailwind CSS and ESLint. Phase 5 adds Supabase student registration, sign-in/sign-out, server-checked roles, protected placeholder pages, and administrator-managed staff invitations.

The approved proposal describes a web system where students search and reserve books and view loans, librarians manage copies and transactions, and administrators manage roles, policies, and reports. A Generative AI chatbot will answer questions from librarian-approved information. Proposed stack: Next.js, Supabase, Vercel, Git/GitHub, and a Generative AI API.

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

`NEXT_PUBLIC_SITE_URL` defaults to `http://localhost:3000` for local confirmation links. Set the matching URL in Supabase Auth's allowed redirect URLs when email confirmation is enabled. Administrator staff invitations also require a Supabase **Secret key** in `SUPABASE_SECRET_KEY` in `.env.local`. This server-only key is optional for student sign-in and must never use a `NEXT_PUBLIC_` name, appear in the browser, or be committed. It is configured only in the ignored local environment for the Phase 5 prototype; do not copy it into shared files.

Open http://localhost:3000. To check the project:

```bash
npm run lint
npx tsc --noEmit
npm run test:db
npm run test:auth
npm run build
```

`npm run test:auth` is a hosted check for three disposable `@example.test` accounts. Their passwords are kept only in the ignored `.env.local`; the script never prints credentials or tokens. Phase 5 hosted role checks passed on 2026-11-29. The staff invitation form is implemented, but delivery testing failed with a reserved `.example.test` address while custom SMTP is disabled; use a team-controlled inbox or approved email sandbox before verifying delivery. Synthetic accounts are for development only and are not real library users.

The Supabase utilities use cookie-based sessions. Student self-registration always creates a student profile; librarians and administrators can only be invited by a verified administrator. Protected pages check the authenticated user and `public.users` role on the server, while the database continues enforcing RLS and protected role changes. The profile trigger ignores client-supplied roles. Development uses synthetic data. The six-table schema and Auth profile-trigger migration are versioned in `supabase/migrations/`; isolated database checks run with `npm run test:db`. Role-specific library modules and the chatbot remain for later approved phases.

## Team Git workflow

The local repository has `main` for stable work and `dev` for integration, both connected to the confirmed private GitHub repository. Use `feature/<short-task>` branches for individual tasks. Open a pull request from each feature branch to `dev`, request a teammate review, and merge tested changes. Promote reviewed, integrated work from `dev` to `main` when it is ready. Keep commits small and describe their actual changes.

The repository slug is `Library-Booking-Borrowing-System`. The `references/` folder is excluded because the submitted proposal contains student names. Do not upload those source documents unless the team has reviewed them and approved their inclusion.
