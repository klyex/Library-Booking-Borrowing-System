# Project instructions

Read `docs/SYSTEM_REQUIREMENTS.md`, `docs/DECISION_LOG.md`, the implementation plan and the relevant project skill before working. The submitted proposal in `references/` controls system scope; the final guidelines control course requirements. Preserve both originals and retain the proposal's three specific objectives, separate satisfaction metric, chatbot, three roles and stack.

## Workspace and change safety

- Keep all project reads and writes inside this workspace unless the user explicitly authorizes a specific outside path. Resolve paths before writing; do not follow links or generated paths outside the workspace.
- Do not expose credentials in source, client bundles, logs, screenshots, prompts, commits or documentation. Use server-only environment variables and safe placeholders in examples. Never send secrets or personal student records to the AI service.
- Do not run destructive or hard-to-reverse operations (including recursive deletion, overwriting existing data, database resets, destructive migrations or force pushes) without explicit user authorization for the exact action and target. Inspect targets first and prefer reversible changes.
- Do not create, modify, deploy, purchase, or change external services/accounts without explicit user authorization. Confirm before any unexpected paid service, paid tier, API usage charge or billing change.
- Do not initialize frameworks, install dependencies, configure external services, or write application code until the user explicitly approves implementation. The first approved development phase is Next.js project initialization only.

## Project constraints

Use Next.js, Supabase, Vercel, Git/GitHub, and a Generative AI API. Keep all proposal features and roles. Optional email reminders, downloadable reports and personalized recommendations remain deferred. Use synthetic data for development; never fabricate policies, evidence, tests or results.

Provisional technical assumptions must be labeled as such and kept configurable. Physical-copy reservations, configurable rules, student self-registration with administrator-managed staff accounts, preserved transaction history, and basic administrator reports are proposed design choices; do not present them as official library policies. Gemini is a candidate provider pending verification. Do not implement library-dependent rules as fixed behavior until approved.

Prevent conflicting reservations, duplicate active loans and unauthorized access through database constraints, atomic operations, authentication and Row Level Security designed early. Preserve historical borrowing and return records. Keep chatbot content limited to librarian-approved information and use server-side provider calls.

## Ongoing evidence

Test continuously and preserve meaningful GitHub commits and reviews. Check deployment compatibility early; external setup/deployment still requires authorization. Record actual test evidence in `docs/PROGRESS.md` and actual AI prompts in `docs/AI_DEVELOPMENT_LOG.md`, including at least six records across required phases. Never claim unrun tests or uncollected feedback.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
