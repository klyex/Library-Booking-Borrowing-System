# Decision log

Status as of 2026-11-29. Prototype choices below are technical assumptions, not official library policies. Use synthetic data and label examples. Record approver and date when confirmed.

## Blocks application development or a dependent module

| ID | Decision | Current handling | Required owner |
|---|---|---|---|
| A01 | User authorization to initialize and implement | Phases 1–4 completed. User approved Phase 5 Authentication and Authorization on 2026-11-29. Later feature modules remain out of scope until their phase is approved. | User |
| A02 | Data model and role security | Six proposal tables, FKs, indexes, constraints, explicit API grants, RLS and protected transaction functions are implemented in the Phase 4 migration. Isolated and hosted metadata/API checks pass. | Team |
| A03 | Reservation target | Prototype migration targets a physical copy. This is a technical assumption, not an approved policy. | Team documents; library confirms before live use |
| A04 | Reservation rules: eligibility, expiry, cancellation, duplicate handling | Prototype allows one active request/approval per copy and cancellation by the requesting student before fulfilment. No automatic expiry is implemented; an approved request remains pickup-ready. These provisional rules do not block prototype development but must not be treated as official. | Library approval before actual library operation or pilot |
| A05 | Borrowing rules: duration, limits, renewals, due/overdue handling and penalties | Staff enter a return deadline, validated against database loan time. No duration, limit, renewal or penalty is hard-coded. Overdue means an active loan is past its recorded deadline. Prototype work may use synthetic data; official rule configuration and use remain pending. | Library approval before actual library operation or pilot |
| A06 | Account implementation | Student self-registration creates only a student profile. A verified administrator creates librarian accounts through the server-only Supabase Auth Admin API and the protected `admin_set_user_role` function. A cryptographically random temporary password is shown once to the administrator; trusted Auth app metadata forces replacement before protected use. The prototype confirms only this administrator-created account; global email confirmation remains enabled. Email invitations remain available but deferred. Client metadata cannot grant roles. Synthetic test accounts and the server-only Secret key remain out of Git. | Team implements securely; library approves identity checks and credential handoff before real accounts |
| A07 | Historical transactions | Preserve borrowing and return history. Any later retention/archive rule is pending library confirmation. | Team and library |
| A08 | Data integrity | Prevent conflicting reservations and duplicate active loans with database constraints/atomic operations and tests. | Team |
| A09 | Reports | Prototype may provide basic administrator reports; exact fields pending library confirmation. | Team / library |
| A10 | AI provider | Gemini API is a candidate only. Verify availability, terms, limits, privacy implications and cost before selection. | Team |
| A11 | Include original reference documents in GitHub | Excluded from Git because the submitted proposal contains student names; do not upload unless the team reviews and approves inclusion. | Team; approval pending |
| A12 | Supabase API grants and RLS | The development project has automatic API access grants for new tables disabled. Every future migration must explicitly configure the minimum required API grants and Row Level Security policies, and verify them before client access. No grants, policies or database objects are created in Phase 3. | Team |
| A13 | Phase 4 migration and remote target | Verified the existing healthy `library-booking-development` project and confirmed no pre-existing public tables or migration history. Applied the reviewed migration without reset/deletion and recorded its version. | Resolved in Phase 4 |
| A14 | Account status | Prototype adds `active`/`suspended` to profiles. Suspended accounts are denied protected app/database access, including existing sessions. Role/status changes are administrator-only; self-removal and removal of the last active administrator are blocked. This is technical access control, not a library eligibility policy. | Implemented Phase 10; real-account criteria need library approval |
| A15 | Policy versions and official classification | New administrator policy drafts are provisional. Approved versions cannot be edited in place; create a new version to preserve history. Only an administrator may mark an approved version official after explicit confirmation of library approval. No official policy content is supplied. | Implemented Phase 10; content and approval require library |

## Blocks only actual library deployment or pilot evaluation

| ID | Decision | Effect | Required owner |
|---|---|---|---|
| P01 | Participating library and permission for observation, interviews, data use and pilot | No real library access or evaluation until approved. | Library / instructor |
| P02 | Official library catalog and policy content | Synthetic fixtures support development; real imports and policy answers wait for approval. | Library |
| P03 | Confirm actual calendar; reconcile proposal Week 10 and course Week 17 | Four-week pilot remains required in proposal scope but is schedule-dependent. Do not assume it fits. | Instructor / team |
| P04 | Pilot participants, baseline tasks, usability definitions, survey and consent/data handling | No target result can be claimed before approved measurements. | Library / instructor / team |
| P05 | Production service accounts, hosting eligibility, backup approach and AI spend | No external configuration, public production deployment, or paid usage before team authorization. | Team; instructor where required |
| P06 | Exact Next.js + Supabase bonus and interpretation of scope/CRUD expectations | Does not block prototype design. | Instructor |
| P07 | Connect private GitHub remote and upload the initial commit | User confirmed the existing private repository and authorized connection/push. `origin` is connected; unrelated histories were merged without rewriting; `main` and `dev` are pushed and track their upstreams at the same verified commit. References remain excluded due student names. | Complete 2026-11-28 |

The proposal's three objectives and separate user-satisfaction success metric remain unchanged. Optional email reminders, downloadable reports and personalized recommendations remain deferred. No official policy or pilot outcome is recorded here.

## Phase 10 decisions and implementation record

- User approved Phase 10 on 2026-11-29 after accepting Phase 9. PR #7 was merged into `dev` as `076fada`; GitHub showed no reviews. Work is on `feature/administrator-module`.
- Account suspension and role management are protected by server authorization and database functions. The database prevents administrators from suspending themselves or removing the last active administrator. Suspended users retain their profile and historical records but lose protected access.
- Library policies use versioned draft, approved and retired records with provisional/official classification. Approval in the prototype does not itself mean official library approval; only explicit administrator confirmation of prior library approval allows the official label. Approved text is immutable; changes require a new version. No official rules or policy text were invented.
- Basic administrator reports are live, view-only database results with search/status/date filters. Downloadable reports remain optional and deferred. Report records omit student identifiers.
- Additive migration `20261129000300_administrator_module_security.sql` was applied to the verified project. The migration was initially absent from its ledger because it had been run in SQL Editor. After confirming the ledger schema and absence of that version, it was registered and read back once. This records the already-applied migration; it did not rerun or reset the schema/data.
- `npm run test:db` passed 15 isolated checks; hosted administrator access tests and production-browser workflows passed with synthetic accounts; Auth/catalog/reservation/borrowing regression tests, lint, TypeScript, production build, syntax and diff checks passed. See `PROGRESS.md` and `TEST_CASES.md`. A synthetic policy test fixture remains retired. Human/teammate review and pilot evaluation are pending; no official policy approval is claimed.
- Commit `9f13dac` is pushed to `feature/administrator-module`. [PR #8](https://github.com/klyex/Library-Booking-Borrowing-System/pull/8) is open into `dev`. GitHub showed no reviews; teammate review/approval is not claimed. Phase 11 remains unapproved and unstarted.

## Phase 5 technical handling

- Phase 5 is approved by the user (2026-11-29). The prototype uses Supabase email/password Auth, cookie sessions refreshed through Next.js 16 Proxy, and server role checks against `public.users`. Registration creates students only; staff invitation is an administrator-only server action. The database's existing `admin_set_user_role` remains the authority for assigning staff roles.
- Proposal check: the submitted proposal requires secure user registration/login and administrator role management, but does not require email-based staff invitations. Email reminders are a separate optional feature. Phase 5 therefore supports an administrator-managed librarian account path without SMTP; the invitation feature is retained and deferred.
- Administrator-managed librarian flow uses Supabase Auth Admin `createUser` only in server code, with per-account `email_confirm: true` and trusted `app_metadata.must_change_password`. It uses an in-memory 32-byte random credential and reveals it once to the authorized administrator. The new user must submit that temporary credential as `current_password` with a different replacement password; Auth Admin then clears the trusted flag. No application role is supplied by the client. This prototype approach is not an official library onboarding policy; identity verification and private handoff require library approval before real accounts.
- The profile trigger migration accepts only a short `display_name`; it never reads a user-supplied role. No RLS policy, table grant, transaction constraint, or historical record behavior changed in Phase 5.
- `SUPABASE_SECRET_KEY` is a server-only requirement for staff invitations. A dedicated project Secret key exists and is stored only in ignored `.env.local`; the application uses it only for Supabase Auth Admin invitations after confirming the caller's database role. It is never used for table access and is absent from client code.
- The project owner bootstrapped only the disposable synthetic administrator profile after the user approved that action. The signed-in synthetic administrator then assigned the librarian role through the existing protected `admin_set_user_role` RPC. Student self-registration remains student-only; user metadata cannot grant a privileged role.
- Hosted Auth checks now pass for all three roles, including own-profile access, expected role visibility, student/librarian escalation denial, administrator self-role-change denial, allowed administrator assignment of another profile, session refresh, and logout. Anonymous profile access is denied. Authenticated access to other students' reservation/loan records and concurrency were not hosted-tested because the project contains no transaction fixtures.
- Invitation delivery test: a user-approved invite to a reserved synthetic `.example.test` recipient returned the form's failure state and created no invited Auth user. The test is deferred by user approval; SMTP was not configured. Email-based staff invitations are not a proposal requirement.
- Default Auth email limitation: official Supabase docs state that default hosted Auth email delivery is restricted to organization team addresses and is currently limited to two messages per hour project-wide while confirmation is enabled ([testing Auth flows](https://supabase.com/docs/guides/auth/testing-auth-flows), [password Auth](https://supabase.com/docs/guides/auth/passwords)). The synthetic hosted sign-up attempt returned `email_address_invalid`; the recovery request returned `over_email_send_rate_limit`. This does not verify delivery to an actual student mailbox. Ordinary student confirmation and password-recovery delivery require an approved email provider; no recovery UI exists yet. Global email confirmation was not changed.
- Security validation: the hosted UI flow created a synthetic librarian, required a changed password before the protected librarian page, and allowed a normal re-login with the replacement password. Student and librarian requests to the administrator staff page were redirected to their own role pages. Hosted role/RLS tests continue to reject direct role changes. No RLS policy was weakened or disabled.

## Phase 3 configuration record

User confirmed the existing `library-booking-development` project is on the Free plan, has the Data API enabled, and has automatic API access grants for new tables disabled. Do not create another project. Phase 3 is limited to local client utilities and environment setup; no database resources or external settings are changed. The configured URL and publishable key passed a read-only Auth health check (HTTP 200) on 2026-11-28. Use only the publishable key; secret keys must remain server-side and are not needed in this phase.

## Phase 4 provisional database behavior

The schema's copy-level reservation, active request hold, student cancellation, and staff-supplied due date are prototype technical assumptions. They are labeled in schema comments/docs and must not be presented as library policy. No synthetic fixtures are inserted into Supabase. The user approved Phase 4; its migration was applied to the verified project through Supabase SQL Editor and its version was recorded in the RLS-enabled `supabase_migrations.schema_migrations` table. Hosted checks found six RLS-protected tables, no `anon` table grants, 14 policies, required indexes, and an HTTP 401 for an unauthenticated Data API read. See `PROGRESS.md` for test evidence. Authenticated student/librarian/admin API tests and concurrent-session race tests remain for later phases; no users or book/policy data were created.

## Phase 6 dashboard implementation

The user approved Phase 6 on 2026-11-29. The prototype uses a shared responsive shell with role-specific navigation and account/sign-out controls. Links for unimplemented modules lead to clearly labeled placeholders. The existing administrator staff-account page remains available only through its server-side administrator check. Dashboard pages show the authenticated profile name and role only; they do not display fabricated book, transaction, overdue, or report counts. This is presentation structure, not confirmation of official library workflows. PR #3 was marked ready and merged to `dev` as `eacde8d`; GitHub showed no reviews, so teammate approval is not claimed. Phase 6 was committed as `3af0b53`; [PR #4](https://github.com/klyex/Library-Booking-Borrowing-System/pull/4) was merged into `dev` as `c6bf77e` on 2026-11-29. GitHub showed no reviews; no teammate review is claimed. Phase 6 test evidence is in `PROGRESS.md` and `TEST_CASES.md`.

## Phase 7 catalog and inventory prototype

- The user approved Phase 7 on 2026-11-29. Student catalog search reads active Supabase books and derives available counts from copy rows. Librarian and administrator inventory pages use the existing `books` and `book_copies` tables. Reservations remain marked for Phase 8; no reservation, borrowing, return, or AI workflow was added.
- Book records with copies are archived through `is_active` so catalog visibility can change without deleting copy or transaction history. Permanent book deletion is offered only for empty records. Copy deletion is permitted only when the database foreign keys find no referencing reservation or borrowing. This is technical data-protection behavior, not an official library policy.
- Versioned migration `20261129000100_staff_book_copy_code_updates.sql` adds only the staff-only copy-code update RLS policy and column grant. The unique `copy_code` constraint remains authoritative; status updates remain restricted to the existing RPC. Hosted target verified as the existing `library-booking-development` project; migration metadata was recorded. No schema tables, data, other RLS policies, or external settings were reset or removed.
- Synthetic catalog data was created only for hosted tests and cleaned up after browser checks. Do not import or enter a real library catalog until the library confirms source data and fields. No title/author uniqueness rule was added because the current schema has no edition identifier; copy identifiers are unique.
- No official catalog or availability policy is assumed. Availability means copies whose current database status is `available`; this technical status mapping does not determine reservation eligibility.

## Phase 8 reservation prototype

- The user approved Phase 8 on 2026-11-29. PR #5 was merged to `dev` as `834719d`; GitHub showed no reviews, so no teammate review is claimed. The synchronized base was `dev`, and implementation is on `feature/reservation-management`.
- The student catalog requests one available physical copy through the existing database function. Students see their own request history and may provisionally cancel requested/approved requests. Staff search/filter the queue and approve/decline requested rows. Approval keeps the copy reserved for Phase 9; decline or permitted cancellation releases it. Dates are displayed in UTC. No expiration automation was added.
- These statuses and transitions reuse the Phase 4 functions and constraints; no new migration, remote schema change, database grant, RLS change, or permanent policy value was introduced. The interface states that the workflow is provisional and requires library confirmation. The manual four-week pilot, baseline, participant permissions, and academic schedule remain unresolved; a blank objective-1 timing template is in `TEST_CASES.md`.
- Hosted test data and the disposable second synthetic student used for concurrency were removed by exact test IDs. No real student or library data was used. See actual results in `PROGRESS.md` and `TEST_CASES.md`.

## Phase 9 borrowing and return prototype

- The user approved Phase 9 on 2026-11-29 after PR #6 was verified merged into `dev` as `4d66519`. GitHub showed no reviews; teammate approval is not claimed. Work is on `feature/borrowing-return-management`.
- The additive `20261129000200_validate_loan_student_role` migration checks that the borrower is a student and the selected deadline follows the database-recorded loan time. It preserves the existing protected transaction operations, RLS and table grants. Staff enter due dates; no official duration, renewal, fine or payment policy was invented.
- Hosted tests verified reservation-based pickup eligibility, role and student matching, transaction links, duplicate/conflicting requests, concurrency, due date, returns, availability, historical retention, ownership and unauthorized attempts. Browser workflows passed for student request/history, librarian approval, loan and return, due dates and overdue view at mobile and desktop widths. See the actual evidence in `PROGRESS.md` and `TEST_CASES.md`.
- Reservation expiry remains unsupported; an approved copy stays reserved for pickup until acted on. Library rules, actual service use, and the four-week pilot require approval and confirmed scheduling. The blank objective-2 transaction verification template records no pilot data.
- Implementation commit `f9a0e9e17da9033e9380794fbe216575b3535cdb` is pushed to the feature branch. [PR #7](https://github.com/klyex/Library-Booking-Borrowing-System/pull/7) is open into `dev`, unmerged, with no teammate review or approval recorded.

## Phase 11 chatbot decisions and implementation record

- User approved Phase 11 on 2026-11-29 after accepting Phase 10. PR #8 was verified merged into `dev` as `50b3170`; GitHub showed no reviews. Work is on `feature/generative-ai-chatbot`.
- Official Gemini docs were checked on 2026-11-29. The official Node SDK is `@google/genai`, with Interactions API examples using `system_instruction`, `store:false`, and `output_text`. The official model page lists `gemini-3.5-flash-lite` as stable and recommends it for new applications; the official pricing table lists free standard input/output tokens. Free-tier content may be used to improve Google products, limits depend on account eligibility, and paid use requires a different tier. Links: [text generation and Interactions API](https://ai.google.dev/gemini-api/docs/text-generation), [model list](https://ai.google.dev/gemini-api/docs/models), [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing).
- Prototype selects `gemini-3.5-flash-lite` as the provider candidate but does not enable billing, search grounding, tools, automatic continuation, or server-side interaction storage. Only a bounded general question and short relevant policy excerpts may be sent. No profile, ID, email, loan/reservation history, credentials, or role data goes to Gemini. Out-of-scope, prompt-injection, private-record, and action requests are refused before any provider call.
- Retrieval requires both `status='approved'` and `classification='official'` under student RLS. Titles with more than one approved official version are excluded until their current version is unambiguous; no version is guessed. Provisional/synthetic/retired content is excluded. No official policy text is supplied, so normal product usage returns the librarian fallback without calling Gemini.
- At the time the Phase 11 implementation was first recorded, AI Studio showed two existing keys but did not identify one as dedicated to this project. None was read or copied. At that point `.env.local` lacked a Gemini key, so live verification was pending. The team later supplied a dedicated Free-tier key; the dated continuation below records the completed checks.
- The route is student-only, verifies active role on the server, checks same-origin signals, limits JSON bodies and question length, uses an 8-per-minute in-memory per-user limit, and returns sanitized provider errors. Provider calls are disabled unless the server has a key and `GEMINI_FREE_TIER_CONFIRMED=yes`; the team verified Free tier and disabled billing for the current test project. Do not reuse this confirmation for a different provider project. Rate limiting is prototype per-process only. This design has no database mutation tools or action access. Model responses remain fallible and require librarian review before operational reliance.
- `@google/genai` 3.6.1 is installed; npm reported zero vulnerabilities but flagged the transitive `protobufjs` postinstall script as not yet approved; it was not approved. At the initial Phase 11 record, verification was in progress. The continuation below records completed live and regression checks. Phase 12 has not started.
- Initial Phase 11 GitHub record: implementation commit `a543f0488440feee7a234b1ecd41938d82a99b9f` was pushed to `feature/generative-ai-chatbot`; Draft PR #9 was opened into `dev` while live testing was pending. After live verification, the user authorized marking it ready; it was marked ready and merged during Phase 12. GitHub showed no teammate review or approval.
- 2026-11-29 continuation: the user confirmed a dedicated API key was configured in ignored `.env.local` for the `library-booking-ai` project and that AI Studio displayed Free tier with paid billing disabled. A non-secret check confirmed configuration and Git ignore status. Official Gemini pricing lists standard input/output for `gemini-3.5-flash-lite` as free; one live request using only an in-memory synthetic demonstration policy fixture passed grounding and test-only-label checks. No credential or answer text was recorded. This does not validate official library policy or future quota. No billing was enabled. No approved official library policy is available, so product use still falls back to staff referral. Full Phase 11 regression, lint, TypeScript, production build, and diff checks passed on consistent localhost configuration; see `TEST_CASES.md` and `PROGRESS.md`. The live-evidence and documentation update was committed and pushed as `58bfd3c918267286bc89e549968797ca8331b838` to the feature branch and reflected in PR #9.

## Decision 22 — System-use chatbot guidance

- **Date:** 2026-11-29.
- **Decision:** Keep the existing Gemini provider and add a small code-verified system-use FAQ separate from the library policy source. Gemini may paraphrase only the matched workflow; the deterministic FAQ is used if Gemini is unavailable or the generated response fails the safety check.
- **Scope:** FAQ covers current UI for catalog search, reservation request/cancellation, librarian pickup and borrowing entry, returns, student due dates, and borrowing history. It does not define library eligibility, duration, deadlines, fines, hours, limits, or any official rule. Official-rule answers still require approved official policy records; none were added.
- **Security/cost:** Existing student authorization, server-only key, request limits, privacy filters, prompt-injection protections, no-action boundary, and Free-tier gate remain. Current official Gemini pricing lists standard text input/output for `gemini-3.5-flash-lite` as Free tier; billing remains disabled and eligibility/quotas can change.
- **Verification:** Core (12 cases), authenticated browser suite, one live Gemini system-use response, lint, TypeScript, and production build passed. See `docs/TEST_CASES.md`; generated answer text and credentials were not logged.

## Decision 23 — Keep preview builds independent of runtime credentials

- **Date:** 2026-11-29.
- **Context:** The first Vercel Preview build for PR #11 failed while prerendering `/login`: Supabase runtime variables are scoped to Production. The local build had passed because `.env.local` supplies them.
- **Decision:** Resolve request-specific data before creating authenticated Supabase clients on public login and registration pages. This lets Next.js render those pages at request time while keeping production credentials scoped to Production.
- **Verification:** A local production build with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` absent passed after both pages used request-time rendering. No Vercel environment variables were changed. The updated PR #11 Preview completed successfully.

## Decision 24 — Production system-use assistant verification

- **Date:** 2026-11-29.
- **Promotion:** Merged `main` into `dev` as `ff775ba` to preserve main-only deployment documentation and Git history, resolving the two documentation conflicts by retaining both sets of phase records. PR #12 then merged `dev` into `main` as `081f879`; Vercel reported the production deployment Ready at the existing stable URL. No teammate review was shown or claimed.
- **Live Gemini:** Reservation, cancellation, borrowing, return and due-date questions were tested through the deployed app with the existing synthetic Student account. All five categories produced a `system_usage_ai` response naming the expected page and passing the unsupported-policy check. The first return request used `system_usage_faq`; after cooldown, its retry used `system_usage_ai`.
- **Fallback and safeguards:** Production browser checks passed for the official-policy fallback, role access, request origin/size checks, unrelated and prompt-injection/private-record refusals, and responsive assistant UI. Core tests separately simulated Gemini failure and unsafe output to verify the fixed FAQ. No official policy, account, credential, environment, database, billing, or unrelated service was changed.

## Phase 12 integration decisions and evidence (2026-11-29)

- The user approved Phase 12 after accepting Phase 11. Draft PR #9 was marked ready and merged into `dev` as `cc7734ee8329a750c7954389549053c3071a0b3d`. GitHub showed no teammate review; no review or approval is claimed. Local `dev` was synchronized and `feature/testing-integration` was created from the merge commit.
- A complete synthetic flow covers all three roles: student reservation, librarian approval/loan, student due-date/overdue/history, librarian return, and administrator report verification. The exact test-created transaction rows were removed.
- The Phase 12 signup and recovery checks to reserved synthetic `.example.test` addresses returned `email_address_invalid`. Earlier Phase 5 recovery checking returned `over_email_send_rate_limit`. No delivery to a real mailbox has been demonstrated. Keep confirmation and RLS intact. Classroom demonstration uses pre-confirmed synthetic accounts with credentials kept private; SMTP remains deferred.
- Phase 12 added a repeatable desktop/mobile route and keyboard focus audit, plus requirements/deployment checklists in `TEST_CASES.md`. The original three objectives and separate satisfaction metric remain unchanged and unmeasured. The four-week pilot depends on schedule reconciliation and library/instructor approval. Phase 13 deployment has not been authorized or attempted.
- Sequential regression/browser results, lint, TypeScript, production build and a secret/reference exclusion scan are recorded for this phase. Commit `d078663` is pushed on `feature/testing-integration`; [PR #10](https://github.com/klyex/Library-Booking-Borrowing-System/pull/10) is open into `dev`. GitHub shows no reviews. No teammate review/approval or merge, pilot, satisfaction outcome, official policy, live deployment or paid service is claimed.

## Decision 17 — Phase 13 approval and production branch promotion

- **Date:** 2026-11-29.
- **Decision:** User approved Phase 13 deployment. PR #10 was integrated into `dev`; after integrated checks passed, `dev` was fast-forwarded to `main` and pushed. Both branches are synchronized at `79dcddf`.
- **Verified target:** The open Vercel Incognito setup page showed the authorized personal Kyla Hobby scope, the exact Library-Booking-Borrowing-System GitHub repository, project name, Next.js framework, root `./`, and `main` production branch. No Vercel project was created and no deploy button was clicked because UI input was unavailable.
- **Pending:** Manual Vercel project/environment setup and Supabase Auth Site URL/redirect configuration. Use only synthetic credentials/data; never upload the `PHASE5_*` test passwords. Do not use the unrelated Chrome Vercel session.
- **Data:** Three `SYNTHETIC DEMO` books and copies were added through the authenticated Librarian RLS workflow in `library-booking-development`; they are not library-approved catalog or policy data.
- **Security:** `.env.local` remains ignored/untracked; tracked files contain no values from configured Supabase/Gemini keys or synthetic passwords. No paid services, billing, SMTP, or unrelated accounts were changed.

## Decision 18 — Manual import required for production secrets

- **Date:** 2026-11-29.
- **Verified:** The signed-in built-in browser is scoped to `kyla13`; Vercel shows the Hobby plan. Created only the project `library-booking-borrowing-system` for the authorized repository, `main`, Next.js and root `./`.
- **Configuration:** `GEMINI_FREE_TIER_CONFIRMED=yes` is saved in Production. Vercel's `.env` import button did not expose a local file chooser in the browser tool. The ignored `.env.phase13-upload` file was prepared from `.env.local` with only Supabase URL, publishable key, server-only secret key and Gemini key. No test-account variables are included.
- **Pending:** User must choose `.env.phase13-upload` using the Vercel Import `.env` control and save the four values to Production. Then deploy `main`, set production `NEXT_PUBLIC_SITE_URL` to the assigned URL, configure exact Supabase Auth URLs, and run live checks. Delete only the exact temporary upload file after confirming the import.
- **Guardrails:** No secret value was displayed or committed. No DNSC/FacultyWise/Firebase resource, unrelated repository, domain, SMTP service or paid feature was changed.

## Decision 19 — Phase 13 production deployment verified

- **Date:** 2026-11-29.
- **Deployment:** `https://library-booking-borrowing-system.vercel.app` in the personal `kyla13` Hobby scope, connected to the exact private project repository and production `main` branch. Vercel reported deployment Ready for commit `7538c96`.
- **Production configuration:** Six required variables are set for Production; server credentials are secret-typed, and no test-account variables were uploaded. The temporary filtered env upload file was removed after verifying the configured names. No paid Vercel/Gemini service was enabled.
- **Auth:** The existing `library-booking-development` Supabase project has the production Site URL and exact production callback, plus the exact localhost callback for development. Global email confirmation remains enabled; SMTP and real confirmation/recovery remain deferred.
- **Evidence:** Live role login/session, catalog, reservation, borrowing/return, administrator report and assistant fallback browser tests passed with synthetic accounts. The application build, lint, TypeScript, integrated regression suites, responsive checks and secret scan passed. No live Gemini call was made during deployment verification because no official policy content exists; Phase 11 contains the separate synthetic live test.
- **Scope/limits:** The backend remains a development project with synthetic records. No library policy, pilot, real-user feedback or student data was created. The four-week pilot and objectives remain pending schedule/approval.
# Decision 20 — Phase 14 evaluation preparation; proposed pilot replacement pending

- **Date:** 2026-11-29.
- **Decision/status:** User approved Phase 14 preparation. The original proposal remains authoritative and unchanged: three specific objectives, targets of 50% reservation-time reduction, 100% pilot transaction recording by Week 10, and 85% task completion during a four-week pilot, plus a separate 80% positive user-satisfaction metric. The user asked the team to seek instructor approval for short-term functional testing and UAT instead of the four-week pilot; instructor approval has not been received.
- **Prepared:** Separate proposed revision and blank evaluation instruments in `docs/PROPOSED_EVALUATION_REVISION.md` and `docs/EVALUATION_INSTRUMENTS.md`. No official objective, target, evaluation period, system behavior, or scope was revised. No evaluation results were collected or claimed.
- **Approval gates:** Confirm instructor decision, actual remaining academic dates, participating-library permission, participants/consent/privacy, approved task and survey definitions, and the period used for the 100% transaction measure before conducting human evaluation. Keep automated/software verification separate from UAT and user feedback.

# Decision 21 — Phase 15 academic deliverable preparation

- **Date:** 2026-11-29.
- **Decision/status:** User approved Phase 15 documentation preparation. The original proposal and the three objectives/targets remain unchanged. The Phase 14 pilot replacement is still pending instructor approval.
- **Prepared:** Updated README, scope content draft, technical report, three-part presentation script, synthetic demonstration guide, and guideline-based checklist under `submission/`. Documentation commit `d734675` was pushed on `docs/phase-15-academic-deliverables`. No video was recorded and no submission was made.
- **Open checks:** The final guide says to use ChatGPT plus Codex or Claude Code, but the current AI log contains Codex records only; team must confirm actual ChatGPT use and document only genuine prompts. Proposal text says three team members but lists two names; complete roster/assignments need team confirmation. Scope form template, if separately provided by instructor, was not in the supplied references. The provided guide specifies no video duration.
- **Safety:** No application, database, authentication, deployment, or external account settings changed. No credential, pilot measure, human feedback, instructor approval, or teammate review was added.

## Decision 25 — Record user-reported final manual checks

- **Date:** 2026-11-29.
- **Evidence source:** The user reported personally testing the deployed application and six chatbot retests. The report is recorded in `docs/TEST_CASES.md` and `docs/PROGRESS.md`; it was not independently observed and no screenshots or objective measurements were supplied.
- **Result:** The user reported successful checks across all three logins, catalog/inventory CRUD, reservations, borrowing/returns/due dates/history, availability updates, administrator reports, librarian account/suspension actions, policy version workflow, browser access restrictions, registration validation, and overdue empty state. The mobile responsiveness check was reported failed; reproduction details remain missing.
- **Chatbot:** Reservation/cancellation/return received Gemini-generated system-use guidance; due-date navigation used the verified FAQ; borrowing duration received the official-policy fallback; unrelated question was refused. No official library policy was established.
- **Status:** These manual checks are not a pilot, formal UAT, user-task-rate study, or satisfaction result. Original proposal objectives and targets remain unchanged; instructor approval for the proposed pilot replacement remains pending.

## Decision 26 — Final academic documentation Git status

- **Date:** 2026-11-29.
- **Preserved history:** The five pending documentation edits were committed as `612c2e1`. The Phase 15 academic deliverables branch (commits `d734675`, `8170978`, `3955051`) and current main history were preserved in merge commit `33a4332` on `docs/final-submission-evidence`.
- **Remote status:** The branch was pushed to the confirmed private repository and tracks `origin/docs/final-submission-evidence`. Local and remote branch tips matched at `33a4332` before the follow-up progress update. `main` remains at `081f879`; no Phase 15 PR, teammate review, or integration merge has occurred yet.
- **Checks:** The finalized 13-file set contains Markdown documentation only. `git diff --check`, local Markdown link validation, key-pattern checks, and comparison against configured secret values passed. `.env.local` is ignored/untracked; reference and staging files remain excluded. No application, database, service setting, or deployment operation was changed.
- **Next gate:** Integrate the documentation branch through the repository's review workflow. No direct push to `main` or force push was performed.

## Decision 27 — Documentation branch preview status

- **Date:** 2026-11-29.
- **Observed:** GitHub integration automatically created Vercel Preview deployments for documentation-only commits `33a4332`, `feb7123`, and `7b15eb3`; the authorized project dashboard showed all three Ready. The Production deployment remained on `main` commit `081f879`.
- **Scope:** No separate deployment was initiated. No application files, production environment, database, credentials, billing, or other services were changed. Any additional Preview created by a later documentation push is an automatic GitHub integration action.

# Decision 28 — Account settings and password change (prototype)

- **Date/status:** 2026-12-06; implemented locally after explicit user request. No push, merge or deployment was authorized in this task.
- **Handling:** All three roles use protected `/account-settings` for read-only display name/email/role details and password changes. The existing administrator-created temporary librarian flow remains on `/change-password` and shares the accessible form controls and validation while retaining the trusted `must_change_password` gate.
- **Security:** Current-password verification occurs server-side through a non-persisting Auth client; password values are never stored or logged; successful changes sign out all sessions before redirecting to login. No schema, RLS, role, transaction or external-service setting changed.
- **Evidence/limits:** Synthetic browser checks passed for all roles, invalid/reused/mismatched passwords, successful change, re-authentication and temporary librarian replacement. Screenshots are in ignored `tmp/account-settings-2026-12-06/`. Owner-reported student registration confirmation from 2026-11-29 is retained as user evidence only; SMTP/password-recovery/staff-invitation delivery and formal human evaluation remain pending.

# Decision 29 — Final Account Settings production release

- **Date/status:** 2026-12-06; approved scope released through the existing GitHub/Vercel workflow.
- **Integration:** PR #19 merged the feature into `dev` as `c5d2cfb`; PR #20 promoted `dev` into `main` as `df311a1`. No unrelated branch or project was changed.
- **Deployment:** GitHub reported the Vercel deployment `B8kUkM8UBWybrpyRB6c3GLWmh26U` successful for `df311a1`; production smoke checks passed at the unchanged official URL. The Vercel dashboard itself was not accessed because computer-use URL safety could not determine its target.
- **Security/evidence:** Disposable release accounts were deleted and readback found zero remaining. Existing credentials, legitimate accounts, demonstration records and transaction history were preserved. Access-token expiry remains governed by the existing proxy/provider behavior; no claim of immediate invalidation of already-issued access tokens is made. SMTP/recovery, formal accessibility, UAT, pilot and institutional-policy validation remain pending.

# Decision 30 — Production logout confirmation hotfix

- **Date/status:** 2026-12-06; release-blocking defect reproduced and fixed under explicit hotfix authorization.
- **Observed defect:** On deployed main `89a5975`, confirming Sign out from the shared profile menu did not log out Student or Administrator during the owner's manual test; Librarian behavior had not yet been verified. Local production mode reproduced the same failure.
- **Root cause:** The profile menu's document-level outside-click listener treated the portaled confirmation dialog as an outside click. It closed/unmounted the profile menu on pointer-down before the dialog Confirm button's click event, so the existing server-action form never submitted.
- **Decision:** Keep the existing confirmation dialog and server logout action. Add a `data-confirmation-dialog` marker to the shared modal portal and ignore modal pointer events in the profile menu's outside-click handler. Add `npm run test:logout:browser` to cover confirmed logout, cancellation, session/protected-route behavior and re-login for all three roles on desktop/mobile. No auth, cookie, role, RLS, schema, transaction, credential or external-service change was made.
- **Evidence:** Local production-mode regression passed all three roles. Production regression passed all three roles at `https://library-booking-borrowing-system.vercel.app/` after deployment. PR [#23](https://github.com/klyex/Library-Booking-Borrowing-System/pull/23) merged into `dev` as `64760e1c81a193cff4adffd5ccc64f471f13ae5b`; PR [#24](https://github.com/klyex/Library-Booking-Borrowing-System/pull/24) merged into `main` as `9ebdad032896e0c830221eb4dc3daf32859565ef`; Vercel deployment [CjiS2RvXj2brMNS6zgaghAzdEEe2](https://vercel.com/kyla13/library-booking-borrowing-system/CjiS2RvXj2brMNS6zgaghAzdEEe2) reported Ready.
- **Limits:** Screenshots are in ignored `tmp/logout-hotfix-production-2026-12-06/`. No temporary accounts or records were created. Formal screen-reader, physical-device, UAT, pilot and official-policy validation remain pending.

# Decision 31 — Optional book descriptions and private cover images

- **Date/status:** 2026-12-07; Phase 2 and Phase 3 implemented locally after Checkpoint 1 approval. Hosted migration and Storage setup remain deferred until the next approval checkpoint.
- **Schema:** Additive migration `20261207000100_book_description_cover_storage.sql` adds nullable `books.description` and `books.cover_image_path` with bounded checks. Existing IDs, foreign keys, copies, reservations, borrowings and return history remain unchanged. Catalog actions fall back to the legacy column set until the migration is applied.
- **Storage:** The proposed bucket is private `book-covers`, limited to JPEG/PNG/WebP and 2 MB. Storage setup is guarded for the local PGlite harness. No authenticated Storage mutation policies are created; server-only `SUPABASE_SECRET_KEY` performs uploads/removals only after server role checks and image validation. Students receive five-minute signed URLs only for active books whose stored path matches the record; staff can read staff-visible covers. Signed URLs are never stored.
- **Validation/lifecycle:** Sharp validates actual decoded content, MIME/format, dimensions and pixel count, strips metadata, resizes and normalizes to WebP. Replacement uploads first, updates the database conditionally on the previously referenced path, then attempts old-object cleanup. Failed updates remove the new object; concurrent edits cannot delete a cover that won the conditional update. Orphan cleanup after an external Storage failure remains a documented operational limitation.
- **Verification:** Isolated database security tests (15), catalog access, interface accessibility, public contrast, lint, TypeScript, build, diff checks and production-mode public HTTP checks passed. Focused Chrome screenshots are in ignored `tmp/book-description-cover-enhancement/`. Hosted upload/Storage policy, signed-URL expiry and Vercel delivery tests were not run because hosted changes are explicitly deferred. Docker/local Postgres is unavailable.
- **Scope:** Descriptions and covers remain optional. No AI-generated description, internet cover retrieval, policy, authentication, RLS transaction rule, unrelated project or deployment was changed. Work remains local on `feature/book-description-cover-image`.

# Decision 32 — Phase 4 testing-only checkpoint for book descriptions and covers

- **Date/status:** 2026-12-07; local testing completed. Hosted migration and Storage remain pending explicit approval.
- **Code/test decision:** Keep image validation in a reusable server-only module and expose a focused `npm run test:cover:validation` check. The app continues to enforce decoded MIME/format, 2 MB input/output, 4000px side, 16MP, metadata stripping and WebP normalization before any future upload.
- **Evidence:** Focused cover validation, 15 isolated database checks, catalog/Auth/reservation/borrowing/administrator access, assistant core, interface accessibility, public contrast, logout browser, lint, TypeScript, build and diff checks passed. Several existing feature browser harnesses remained flaky at the login/session step and are recorded as blocked rather than passed.
- **Scope guard:** No hosted Supabase database or Storage resource, Vercel configuration, credentials, external account, branch, merge or deployment changed. Intentional demonstration books and history were preserved.
- **Next gate:** Before any hosted change, confirm a recoverable Supabase backup/rollback path, inspect the exact target project, review the controlled plan in `docs/BOOK_COVER_HOSTED_RELEASE_PLAN.md`, and obtain explicit approval.

# Decision 33 — Checkpoint 3 hosted cover release verification

- **Date/status:** 2026-12-07; user-approved hosted migration and Storage verification completed. No GitHub merge or deployment has occurred yet.
- **Target/recovery:** The authenticated Supabase dashboard confirmed `library-booking-development` (ref `jhhgblywexojfjbnhjcu`) on the Free plan. Supabase reports no provider backup/PITR. A protected ignored logical snapshot of the six application tables was captured before the additive change; it is not a full database, Auth, or Storage backup. Recovery remains forward-fix/additive only.
- **Hosted change:** Executed the reviewed migration `20261207000100_book_description_cover_storage` once in SQL Editor. It added nullable description/cover-path columns and checks, explicit books grants, a private `book-covers` bucket (JPEG/PNG/WebP, 2 MB), and a read policy for staff/active catalog paths. A follow-up managed-ledger query did not find the new version; the SQL Editor metadata insert was not retained. Reconcile this metadata with the Supabase CLI before any future automated migration push. No existing rows, history, RLS safeguards or unrelated resources were changed.
- **Evidence:** The disposable hosted test passed synthetic staff/student sign-in, upload and signed reads, five-minute token issuance, public-object denial, student upload/delete denial, malformed value constraints, replacement cleanup, conditional concurrent replacement, removal, and exact row-count restoration. Local lint, TypeScript, build, focused cover validation, database/security, catalog/Auth/reservation/borrowing/administrator access, assistant-core, interface accessibility, public contrast, logout browser and diff checks passed. Existing multi-role browser harnesses were not counted as passed in this run because their login reuse is flaky; no failure was hidden.
- **Next gate:** Push the reviewed feature branch, create/merge the feature→`dev` and `dev`→`main` PRs when checks permit, verify Vercel preview/production, and run focused production cover checks. Keep the feature optional and synthetic; do not enable billing or alter unrelated projects.

# Decision 34 — Checkpoint 3 controlled production release

- **Date/status:** 2026-12-07; PR #31 merged feature→`dev` and PR #32 merged `dev`→`main`. No teammate review is claimed.
- **Commits/deployment:** `dev` merge `123fb11c98bc4cea6310e9cd11c431736b8344ea`; `main` merge `71d9326223c6b816123d230344c54ee4c6bdf5e5`. GitHub's Vercel status reported Ready for production deployment `7M5c8zqVBwPbLv92pmjLEdLQneBG`.
- **Production evidence:** The three synthetic roles passed the production logout/protected-route/re-login regression at desktop/mobile sizes. Focused Playwright checks loaded Student catalog, Librarian inventory and Administrator overview at 1440px with no console/page errors; ignored screenshots are listed in `PROGRESS.md` and `TEST_CASES.md`.
- **Limitations:** No production records were changed. The latest migration's managed-ledger row was not retained and requires Supabase CLI reconciliation before future automated pushes. The Supabase Free plan has no provider backup/PITR. No UAT, pilot results, official-policy approval, teammate review, screen-reader audit or physical-device certification is claimed.

# Decision 35 — Local cover preview and notification lifecycle refinement

- **Date/status:** 2026-12-08; implemented and verified locally on `fix/book-cover-preview-and-notifications`. Push, merge and deployment remain pending user approval.
- **Decision:** Use a shared client `ActionFeedback` component for consistent success/info expiry, persistent error/warning feedback, accessible dismissal, and pending-state handling. Keep transaction/business actions and server authorization unchanged.
- **Cover behavior:** Keep previews local to the form, use `object-contain`, provide an accessible full-preview dialog, revoke temporary blob URLs, and reset Add Book state only after a successful action. Edit Book retains existing cover persistence and exposes a non-destructive removal state until save.
- **Constraint:** Limit browser Add/Edit descriptions to 2,000 characters with server validation. The existing database limit remains 4,000 because a schema migration was not authorized; this is documented as a direct-client limitation rather than hidden.
- **Evidence:** Focused cover browser checks, catalog walkthrough, regression suites, lint, TypeScript, build, diff check and `npm audit --omit=dev --audit-level=high` passed. No credentials, external services, hosted data or unrelated projects were touched.

# Decision 36 — Repeated-success notification lifecycle correction

- **Date/status:** 2026-12-08; release-gate correction verified locally before push.
- **Root cause:** Dismissing a success message focused its dismiss button and left the shared feedback component's pause state set. A subsequent identical success was visible but never started its five-second timer.
- **Fix:** When a new pending operation begins, asynchronously reset both the dismissed message key and pause flag. This preserves hover/focus pausing, allows repeated identical successes to display and expire, and leaves errors/warnings persistent.
- **Evidence:** Focused browser evidence measured automatic dismissal at 5,390ms and passed hover pause, keyboard-focus pause, manual dismissal, repeated-success reset, Add Book reset and mobile preview checks. No schema, auth, RLS, Storage, credential or external-service change occurred.

# Decision 37 — Controlled production release of cover/notification refinement

- **Date/status:** 2026-12-08; released through the established GitHub/Vercel workflow after the final gate passed.
- **Integration:** PR #35 merged feature→`dev` at `7ca66e9`; PR #36 merged `dev`→`main` at `3e31538`. No reviewer approval was fabricated.
- **Deployment:** GitHub Vercel status completed deployment `FAPnp5YjQGbYBvztvVVFE9SyFxdE` for the authorized `kyla13` Hobby project. Production URL is `https://library-booking-borrowing-system.vercel.app/`.
- **Production evidence:** Disposable synthetic librarian/student workflows verified cover creation, enlarged preview, form reset, persisted catalog/details rendering, saved-cover preview, removal and exact cleanup. Production logout checks passed for all three roles on desktop/mobile. Existing records and history were not changed.
- **Limitations:** No production migration, credential, Storage policy, auth setting or unrelated project changed. The documented 2,000/4,000 description-limit distinction, migration-ledger discrepancy, backup limitation, UAT, pilot and formal accessibility limitations remain.

# Decision 38 — Student Book Details copy-count terminology

- **Date/status:** 2026-12-08; local refinement on `fix/student-copy-count-clarity`. Push, merge and deployment remain pending visual review.
- **Decision:** Use `Available copies` for physical copies whose current status is `available`, and `Total copies` for all physical-copy rows visible for the active book. This replaces the ambiguous `Other copies` label, which combined reserved, on-loan and unavailable copies without explaining the meaning.
- **Scope and safety:** Existing copy statuses, RLS visibility, reservation eligibility, transaction functions, history and two-column responsive cards are unchanged. No schema, policy, database-record or external-service change was made.
- **Evidence:** Focused catalog browser (13 checks), six-width details overflow/label check, hosted catalog/reservation/borrowing access suites, lint, TypeScript, production build and diff checks passed. The first hosted attempt saw a transient DNS/AuthRetryableFetchError; the documented IPv4-first retry passed.

# Decision 39 — Controlled production release of copy-count terminology

- **Date/status:** 2026-12-08; released after the approved visual review and release gate.
- **Integration:** PR #43 merged feature→`dev` at `bbc722a514ee2e761303727a6bac78025f61b0af`; PR #44 merged `dev`→`main` at `b5e1119f3d6fed0b8786db7991f136898ee87544`. No teammate approval was fabricated.
- **Terminology and calculation:** Student details use `Available copies` for rows with status `available` and `Total copies` for all student-visible physical-copy rows for the active book. The former `Other copies` calculation was `book.book_copies.length - available`, which combined `reserved`, `on_loan` and `unavailable` rows without a clear meaning.
- **Production evidence:** Lord of the Flies rendered 2/2 and To Kill a Mockingbird rendered 1/1; an unavailable synthetic demonstration book rendered 0/1 with no request action. Catalog and logout browser checks passed; the reservation browser harness remained blocked by its known login/session timeout, so no production mutation success was claimed.
- **Deployment:** Vercel deployment `9TmcfwkLCssFwoV9oSdMdJsvyKwj` reported completed for main commit `b5e1119`. No schema, RLS, Storage, authentication, business-rule, credential, billing or unrelated-project change occurred.
