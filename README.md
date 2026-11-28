# Library Book Reservation and Borrowing Management System

IT415 project using Next.js App Router, TypeScript, Tailwind CSS and ESLint. The default starter page is in `src/app/page.tsx`. No library-specific features or external services are configured yet.

The approved proposal describes a web system where students search and reserve books and view loans, librarians manage copies and transactions, and administrators manage roles, policies, and reports. A Generative AI chatbot will answer questions from librarian-approved information. Proposed stack: Next.js, Supabase, Vercel, Git/GitHub, and a Generative AI API.

Start with [system requirements](docs/SYSTEM_REQUIREMENTS.md), [implementation plan](docs/IMPLEMENTATION_PLAN.md), and [pending decisions](docs/DECISION_LOG.md). [Workflow](docs/SYSTEM_WORKFLOW.md), [database design](docs/DATABASE_SCHEMA.md), [test cases](docs/TEST_CASES.md), [progress](docs/PROGRESS.md), and [AI development log](docs/AI_DEVELOPMENT_LOG.md) support future work. The [feasibility assessment](docs/FEASIBILITY_ASSESSMENT.md) explains risks and schedule uncertainty.

## Local setup

Requires Node.js 20.9 or newer and npm. From the project root:

```bash
npm install
npm run dev
```

Before using the Supabase client utilities, edit `.env.local` and replace both placeholders with the Project URL and **publishable** API key from the existing `library-booking-development` project. Do not use a secret/service-role key. The template contains placeholders only, and `.env.local` is ignored by Git. Never send the key in chat or add it to source files.

On Windows PowerShell, create the local file with:

```powershell
Copy-Item .env.example .env.local
```

Open http://localhost:3000. To check the project:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Supabase client utilities are prepared, and the configured Project URL/publishable key passed a read-only Auth health check. Database tables, authentication flows, and library features are not configured. The existing project has Data API enabled and automatic API access grants for new tables disabled. Future migrations must explicitly grant only the required API roles and define and test Row Level Security policies before client access. No database objects are created in Phase 3.

## Team Git workflow

The local repository has `main` for stable work and `dev` for integration, both connected to the confirmed private GitHub repository. Use `feature/<short-task>` branches for individual tasks. Open a pull request from each feature branch to `dev`, request a teammate review, and merge tested changes. Promote reviewed, integrated work from `dev` to `main` when it is ready. Keep commits small and describe their actual changes.

The repository slug is `Library-Booking-Borrowing-System`. The `references/` folder is excluded because the submitted proposal contains student names. Do not upload those source documents unless the team has reviewed them and approved their inclusion.
