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
| Purpose | Safely prepare a local initial commit and collaboration workflow without creating or pushing a remote. |
| Response evaluation | Human evaluation pending. Safety review identified student names in the proposal and no GitHub CLI. |
| Changes before use | Excluded `references/` pending approval; added environment/generated/temp ignores; documented that remote creation/push requires further approval. |
| Verification and evidence | Staged-file review found 33 files and no credential-pattern hits; `git diff --cached --check` reported one existing trailing blank line. Local commit `a829224523a5b85c8cca01a45871da01785be3f2`; `main` and `dev` exist. GitHub CLI is unavailable; Git Credential Manager authenticated `klyex`. Read-only check found an existing remote repository with `main`; no remote configured or push performed. See `PROGRESS.md`. |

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
