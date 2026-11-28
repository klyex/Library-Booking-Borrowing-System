# AI assisted development log

Record at least six **actual** prompts throughout the build. Coverage must include scaffolding, frontend, backend/database, and debugging/refactoring. Use ChatGPT and at least one of Codex or Claude Code. Do not reconstruct or invent prompts after the fact.

## Record 1 — Project scaffolding

| Field | Record |
|---|---|
| Date and phase | 2026-11-28; Phase 1 Next.js initialization. |
| Tool | Codex (GPT-6). |
| Actual prompt excerpt | “I approve Phase 1: Next.js initialization only.” And: “Initialize a Next.js application using: - TypeScript - App Router - Tailwind CSS - ESLint - src directory - npm package manager - Import alias @/*” |
| Purpose | Initialize only the approved Next.js starter while preserving reviewed project documents. |
| Response evaluation | Human evaluation pending. Initializer created its app successfully. A first attempt used a dot-prefixed staging directory and was rejected by npm naming rules; it was corrected to `phase1-nextjs-staging`. Staging preserved root README and AGENTS.md. |
| Changes before use | Used the non-dot staging path, `--disable-git`, and excluded generated README/AGENTS.md during transfer. Existing files were retained. |
| Verification and evidence | `npm run lint`, `tsc --noEmit`, and `npm run build` passed after resolving generated staging type-file inclusion and generating Next.js route types. Local server returned HTTP 200 at `http://localhost:3000`; detailed evidence and initial errors are in `PROGRESS.md`. |

## Record 2 — Local Git setup

| Field | Record |
|---|---|
| Date and phase | 2026-11-28; Phase 2 Git and GitHub setup. |
| Tool | Codex (GPT-6). |
| Actual prompt excerpt | “I approve Phase 2: Git and GitHub setup only.” “Review and update .gitignore” for dependencies, build output, environment secrets, generated files and temporary files; “Initialize the local Git repository if it does not already exist”; “Prepare and review the initial commit” after file safety checks. |
| Purpose | Safely prepare the local Git history and connect it to the confirmed private project repository. |
| Response evaluation | Human evaluation pending. The unrelated history was preserved with a merge commit. Remote README contained only the project repository title; complete local documentation was retained. |
| Changes before use | Kept references excluded due student names; retained environment/generated/temp ignores; connected the existing repository only after user confirmation. |
| Verification and evidence | Initial staged-file review found 33 files and no API-key/private-key pattern hits. Remote contained one initial README commit. Merge commit `a599518` preserved both lines. Final local and remote `main`/`dev` all matched `9f5e96ff8591e5890bfd14c579edf4db9a6415d0`; both upstreams are configured. `git ls-files` and `git check-ignore` confirmed sensitive paths are excluded. See `PROGRESS.md`. |

## Record 3 — Supabase local configuration

| Field | Record |
|---|---|
| Date and phase | 2026-11-28; Phase 3 Supabase configuration only. |
| Tool | Codex (GPT-6). |
| Actual prompt excerpt | “I approve Phase 3: Supabase project configuration only.” “Verify the current recommended Supabase integration approach for Next.js App Router using official documentation.” “Install only the necessary Supabase dependencies.” “Create the appropriate browser-side and server-side Supabase client utilities.” “Prepare .env.example using placeholder values only.” |
| Purpose | Configure local Supabase client scaffolding for the already existing development project without creating database objects or changing external services. |
| Response evaluation | User reviewed and accepted the Phase 3 implementation and reported verification results on 2026-11-28. Code checks passed and the configured project returned HTTP 200 from the documented Auth health endpoint. Teammate review is pending. |
| Changes before use | Confirmed the user already created `library-booking-development`; retained publishable-only client configuration; used placeholders; added no proxy/session refresh because Auth is a later phase. Corrected `.gitignore` exception ordering so `.env.local` stays ignored and `.env.example` is trackable. |
| Verification and evidence | `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed. `git check-ignore -v .env.local` showed it ignored; `.env.example` was not ignored. The initial `/rest/v1/` request returned 401, expected for a publishable key per Supabase documentation; `/auth/v1/health` with the key returned HTTP 200. No key was printed or logged. See Phase 3 in `PROGRESS.md`. |

For every record, capture:

| Field | Record |
|---|---|
| Date and phase |  |
| Tool |  |
| Exact prompt |  |
| Purpose |  |
| Response evaluation | Correct / partially correct / incorrect, with reason. |
| Changes before use |  |
| Verification and evidence | Test result and commit/link, if any. |

Create a new copy of this record for each real interaction. The proposal's sample chatbot prompt is an example in the proposal, not an actual development record here.
