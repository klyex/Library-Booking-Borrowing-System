# Test cases to run during implementation

These are planned checks, not results. Record date, environment, tester, expected/actual outcome and defect link in `PROGRESS.md` when run. Use synthetic data until pilot approval.

| ID | Scenario | Expected result |
|---|---|---|
| AUTH-01 | Sign up, login, logout; invalid credentials | Valid user session works; failures are clear; logout removes access. |
| AUTH-02 | Student attempts staff/admin action or role edit | Denied by server/database, including direct requests. |
| AUTH-03 | Student opens another student's reservation/loan | Denied; own records remain available. |
| CAT-01 | Staff creates, reads, updates and safely deletes/archives appropriate catalog entry through UI | UI and database agree; related history remains intact. |
| CAT-02 | Search title, author, category and availability | Matching, empty and invalid cases show correct feedback. |
| RES-01 | Student requests and tracks a permitted reservation | Correct owner and status; librarian can review. |
| RES-02 | Two users request/approve last available copy concurrently | Approved outcome never exceeds actual available copies. |
| RES-03 | Duplicate or invalid request, unauthorized approval | Rejected without partial state change. |
| LOAN-01 | Approved pickup creates loan and due date | Correct student/copy; copy cannot be loaned again while active. |
| LOAN-02 | Return updates copy and loan | Return recorded; old loan stays in history. |
| LOAN-03 | Invalid/double return or overdue display | No duplicate event; overdue uses approved rule and correct dates. |
| ADMIN-01 | Manage roles/policies and view reports | Authorized admin only; policy content matches approved version. |
| AI-01 | Ask supported, unsupported and instruction-bypass questions | Supported answer matches policy; unknown refers to librarian; no transaction action. |
| AI-02 | Inspect outgoing AI request and failure behavior | No credential/personal loan record; clear fallback if provider fails. |
| UI-01 | Narrow screen, keyboard navigation, form errors | Usable layout, labeled controls, visible feedback. |
| DEP-01 | Production build and live link with test accounts | App and routes work; secrets absent from client/repository. |
| EVAL-01 | Timed manual and system tasks, transaction log, usability tasks, survey | Baseline and pilot measures calculated by predeclared method; report actual results only. |

Security tests must cover anonymous, student, librarian and administrator permissions for each protected table and operation. Library-dependent expected outcomes are finalized only after approved rules are recorded in `DECISION_LOG.md`.

## Phase 6 dashboard checks (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Three role dashboards and role-specific navigation | Passed | Existing synthetic student, librarian and administrator accounts signed in using headless Google Chrome. Each dashboard showed only its expected menu items. |
| Protected cross-role routes | Passed | Student and librarian were redirected from administrator staff accounts; student, librarian and administrator attempts to open another role's dashboard returned to their authorized dashboard. |
| Administrator staff account management | Passed | Administrator opened the existing protected staff page and account-creation form. |
| Mobile navigation and layout | Passed | All three role menus opened at 390×844; document width did not exceed viewport width. |
| Upcoming feature placeholders | Passed | Student catalog, librarian inventory and administrator policy pages showed the expected unavailable-state message and no operational data. |
| Logout from dashboard | Passed | Each role's sign-out returned to login and removed the application session. |
| Database/security regression | Passed | `npm run test:db` passed 12 isolated checks; `npm run test:auth` passed hosted synthetic role boundary/session checks. No schema or policy was changed. |
| Static and production checks | Passed | `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed. |

These checks do not establish usability with real participants, library policy approval, or completion of later catalog, reservation, loan, report, or chatbot modules.

## Phase 7 catalog and inventory checks (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Librarian book create, read, edit and eligible delete | Passed | Headless Google Chrome created and edited a synthetic book, then confirmed and deleted it after its unreferenced copy was removed. |
| Physical copy create, read, identifier edit and delete | Passed | Chrome created a copy, rejected a duplicate identifier, changed the unique code and confirmed deletion of the unreferenced test copy. |
| Invalid book fields | Passed | Whitespace-only title and author were rejected by the server action with visible validation. |
| Search, filters, detail and actual availability | Passed | Student catalog searched synthetic title and author, filtered category and availability, showed one database-derived available copy then zero after the staff status change, and displayed the Phase 8 reservation boundary. |
| Safe archival and history protection | Passed | Chrome archived a synthetic book, confirmed it no longer appeared for a student, and confirmed its copy remained in librarian inventory. Isolated DB tests still reject catalog deletion when transaction history references copies. |
| Student inventory write denial | Passed | Hosted Supabase API tests rejected student book/copy inserts, affected zero rows for attempted book/copy-code update and delete, and rejected the protected copy-status RPC. |
| Librarian and administrator permissions | Passed | Hosted synthetic API checks passed book and copy operations for librarians and book operations for administrators; browser confirmed staff route authorization. |
| Responsive and role boundaries | Passed | Headless Chrome found no horizontal overflow at 390×844 or desktop size; student access to librarian inventory redirected to the student dashboard. |
| Database, Auth, static checks and production build | Passed | `npm run test:db` passed 14 isolated checks; `npm run test:auth` passed; `npm run test:catalog:access` passed five hosted groups; `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed. |

The browser test ran against the local Next.js server and existing `library-booking-development` project with only reserved synthetic accounts and synthetic catalog rows. Temporary test rows were removed. No real library catalog, reservation, loan, return, user personal record, policy value, chatbot call, SMTP setting, or paid service was used. The additive migration is `20261129000100_staff_book_copy_code_updates`; it grants staff a column-limited copy-code update under a staff-only RLS policy and does not allow direct copy-status edits.

## Phase 8 reservation checks (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Student request and unavailable-copy handling | Passed | Hosted role test requested a copy and rejected an unavailable copy through the protected RPC. |
| Duplicate/conflicting request and simultaneous race | Passed | Two separate authenticated student clients raced for one copy; exactly one succeeded. A retry was rejected. |
| Ownership and unauthorized review | Passed | The other student could not read the reservation; student approval was rejected. Staff could not insert reservations directly. |
| Cancellation and invalid transitions | Passed | Requested and approved cancellation succeeded for the owner and restored copy availability. Repeated cancellation and review of a declined record were rejected. |
| Approval, decline and copy availability | Passed | Librarian approval left a copy reserved for pickup. Decline restored availability. |
| Browser workflows | Passed | Headless Chrome covered student catalog request/history/cancellation and librarian queue search/filter/approval/decline. Confirmation dialogs were observed; status feedback appeared. Student access to the librarian route was redirected. |
| Responsive and regression checks | Passed | Student reservation view fit 390×844; librarian queue fit 1365×900. Database (14), Auth, catalog access, lint, TypeScript and production build checks passed. |
| Test data cleanup | Passed | Exact synthetic reservation/book/copy rows were removed. The API concurrency test also removed its temporary synthetic student account. |

These are prototype checks on synthetic accounts and test records, not evidence of library approval or pilot outcomes. The protected Phase 4 functions, constraints, grants and RLS policies were reused; Phase 8 added no database migration.

## Timed-task evaluation template: reservation-time objective

This blank template supports the proposal's first specific objective: reduce average time to check book availability and submit a reservation request by at least 50% versus the observed manual process during the four-week pilot. It is not a baseline, test result, or pilot finding. Obtain library/instructor approval, participant permission, task wording, schedule, and data-handling direction before use. Record participant codes only; do not write student names or account details here.

| Participant code | Condition (manual/system) | Start | Finish | Elapsed seconds | Task completed? | Notes (no personal data) |
|---|---|---|---|---:|---|---|
|  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |

Before collecting data, use the same task goal and timing start/stop definition for both conditions, and agree how incomplete attempts are handled. Then calculate:

- Manual average: `sum of included manual times ÷ number of included manual attempts` = ______ seconds
- System average: `sum of included system times ÷ number of included system attempts` = ______ seconds
- Time reduction: `((manual average − system average) ÷ manual average) × 100` = ______%
- Proposal target: **at least 50%**. Result and evidence source: ______

Keep the separate user-satisfaction metric separate from this timed measure. Do not enter a value until observations have actually been approved and recorded. The four-week pilot remains schedule-dependent; reconcile proposal Week 10 and course Week 17 before planning it.

## Phase 4 database tests

The isolated database checks run with `npm run test:db` against PGlite. Synthetic Auth/profile, book, copy, reservation, loan, and policy fixtures stay in the local test process. The suite verifies the six tables, RLS, grants, student ownership, role escalation denial, reservation conflicts, duplicate active-loan constraints, return-history preservation, policy publication visibility, and foreign-key protection; 11 grouped checks passed on 2026-11-28.

Hosted Phase 4 checks on the verified development project confirmed all six application tables have RLS enabled, 14 expected policies and required indexes exist, no `anon` table grants exist, and the reservation RPC is granted only to `authenticated`. An unauthenticated Data API read returned HTTP 401. The migration version/name was read back from the RLS-enabled migration-history table. These metadata/API checks are not a substitute for authenticated student/librarian/administrator behavior tests or true concurrent-session testing; those remain for later phases.

## Phase 5 authentication checks (2026-11-29)

| Check | Result | Evidence / remaining work |
|---|---|---|
| Local public home, login and registration pages | Passed | HTTP 200 and browser showed labeled email/password fields. |
| Unauthenticated role routes | Passed | Student, librarian, administrator and staff-account routes returned 307 to `/login`. |
| Registration mismatch feedback | Passed | A synthetic local form attempt showed “The passwords do not match.” No Auth user was created. |
| Signup profile role and metadata escalation | Passed in isolation | PGlite migration/test confirms the trigger creates `student` despite client metadata requesting `administrator`. |
| Hosted profile trigger migration | Passed | Target project confirmed; migration applied and version recorded; read-only query confirmed security-definer trigger and that client metadata cannot choose the role. |
| Anonymous profile read | Passed | Hosted `npm run test:auth` received an authorization error for an anonymous profile query. |
| Student, librarian and administrator profile/role checks | Passed | Three reserved synthetic accounts signed in; each read its own role. Student saw only its own profile; librarian and administrator could see all three synthetic profiles. |
| Student and librarian privilege escalation | Passed | Direct student role update and student/librarian calls to `admin_set_user_role` were rejected. |
| Administrator role boundaries | Passed | Self-role change was rejected. An administrator assigned the librarian role to another synthetic account through `admin_set_user_role`; verified by the hosted test. The initial administrator profile was bootstrapped through the authorized project-owner SQL console. |
| Hosted session refresh and logout | Passed | Each of the three hosted Auth sessions refreshed successfully; `getUser` confirmed signed-in state after refresh and no user after logout. |
| Cross-student reservation/loan isolation and real concurrency | Not run | No hosted reservation/loan fixtures were created; isolated PGlite coverage remains documented under Phase 4. |
| Unauthenticated protected pages | Passed | Local `/student`, `/librarian`, `/administrator`, and `/administrator/users` requests returned 307 to `/login`; public routes returned 200. |
| Administrator staff invitation delivery | Attempted; failed | User approved a single reserved synthetic `.example.test` invite. The real browser form returned the invitation error and Supabase Auth had no new invite account. Supabase dashboard showed email confirmation enabled and custom SMTP disabled. Use a team-controlled test inbox or approved email sandbox before repeating; no SMTP setting was changed. |
| Administrator-managed librarian creation | Passed | Browser signed in as the synthetic administrator and created a synthetic librarian through the application. The Auth Admin request was server-only; the one-time temporary password was held in process memory and not printed or saved. |
| Forced temporary-password replacement | Passed | The new librarian could sign in only to `/change-password`; direct `/librarian` access returned to the password page. The user replaced the temporary credential using it as the current password, then reached the librarian page and signed in again with the replacement. |
| Student/librarian attempt to open staff management | Passed | Each role was redirected to its own role page and did not see the administrator staff page. `npm run test:auth` also confirmed student and librarian role-assignment RPC attempts are rejected. |
| Hosted student registration email limitation | Blocked for synthetic address | The test-only sign-up call to a reserved `.example.test` address returned `email_address_invalid` and no session. This is not evidence of delivery to a real student address. Supabase documents that the default sender accepts only organization team addresses. |
| Hosted password-recovery email limitation | Rate limited | A single recovery request for the synthetic student returned `over_email_send_rate_limit`; no recovery email or link was received. No password-recovery UI exists yet. Supabase documents a two-email/hour project-wide limit when email confirmation is enabled. |

Phase 5 local checks on 2026-11-29: `npm run test:db` passed 12 grouped checks; `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed. Credentials were read only from ignored `.env.local` by the test script; they were not printed or logged. `.env.local` remained ignored by Git.

The hosted role-check script is `npm run test:auth`. It reads only the synthetic account variables in ignored `.env.local` and refuses email addresses outside the reserved `@example.test` domain. Do not use real student accounts.

The hosted role-specific sign-in, role escalation, profile visibility, session refresh and logout checks are complete. A browser journey confirmed the new administrator-managed librarian flow and role-based staff-page denial. Email invitations are deferred by user approval; the email restrictions above also affect ordinary student confirmation and password recovery to non-team addresses. Phase 8 and Phase 9 now verify cross-student reservation and borrowing isolation with synthetic users.

## Phase 9 borrowing and return checks (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Approved pickup, student identity and copy/reservation match | Passed | Hosted function accepted a correctly approved synthetic reservation and rejected pending pickup, another student, and a librarian profile as borrower. |
| Due-date validation and UTC handling | Passed | Invalid past dates were rejected; a selected deadline was stored at the matching UTC instant. Test assertion compares it to the database loan time rather than assuming local and hosted clocks are identical. |
| Duplicate, direct write and concurrent pickup | Passed | Duplicate/direct student writes were denied. Two separate staff clients raced for the same approved pickup and exactly one loan was recorded. |
| Return and history | Passed | Hosted and browser tests rejected duplicate return, stored the return timestamp, made the copy available, and retained the borrowing row. |
| Owner-only records and unauthorized actions | Passed | Students read only their own borrowing rows; student loan/return attempts and access to staff pages were denied. |
| Student and staff browser workflow | Passed | Headless Chrome completed student reservation request, librarian approval, pickup/loan recording, own due-date/history views, overdue display after deadline, and return. Desktop 1365×900 and mobile 390×844 had no horizontal overflow. |
| Regression suite | Passed | Sequential `test:db` (14 isolated checks), `test:auth`, `test:catalog:access`, `test:reservations:access`, `test:catalog:browser`, and `test:reservations:browser` passed. The browser catalog assertion now reflects the current reservation flow. |
| Cleanup | Passed | Hosted and browser tests removed only test-owned synthetic rows and the disposable synthetic student account. No credentials or tokens were printed. |

These prototype checks use synthetic accounts and records; they are not evidence of library policy approval or pilot success. Reservation expiry remains manual/unsupported; approved reservations do not expire automatically. No duration, renewal, penalty, or payment rule is configured.

## Independent transaction verification template — objective 2

The proposal's second specific objective is to record **100% of borrowing and return transactions processed through the pilot system by the end of Week 10**. This empty template supports later independent verification. It contains no pilot transaction, baseline, participant, or result. Obtain library/instructor approval for the counting boundary, references, and handling method before collecting data. Use participant and transaction codes only; never record student names, account IDs, or credentials.

| Date/session code | Transaction type (borrow/return) | Pilot transaction code | Recorded in system? (Y/N) | Record independently matched? (Y/N) | Discrepancy/action (no personal data) |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

Approved denominator definition: ______. Independent source and verifier: ______. A transaction is counted in the numerator only when the system record is independently matched according to the approved method.

- In-scope pilot borrowing and return transactions: ______
- Independently matched system records: ______
- Recording rate: `(matched records ÷ in-scope transactions) × 100` = ______%
- Proposal target: **100% by the end of Week 10**. Actual evidence/date: ______

Do not fill this template until the four-week pilot schedule, library permission, participant/data handling, and course Week 17 versus proposal Week 10 timing have been resolved. Keep the separate user-satisfaction success metric separate from this objective.

## Phase 10 administrator checks (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Administrator-only access and role/status changes | Passed | Hosted tests allowed admin changes and denied student/librarian attempts; self-role/self-suspension and last-active-admin removal were blocked. |
| Suspended account | Passed | Existing synthetic session lost protected data/RPC access; profile and history remained; reactivation restored use. |
| Users, search and role filters | Passed | Browser search and role/status filters returned matching synthetic profiles; role change was restored after verification. |
| Policies and history | Passed | Admin created/edited/approved/retired a synthetic version; new drafts remained provisional, non-admin classification was denied, approved text could not be edited, and only approved text could be classified official. The synthetic fixture remains retired. No official library approval is claimed. |
| Dashboard totals and reports | Passed | Browser dashboard values matched direct database counts for all 11 displayed totals. Report status/date filters, invalid date range feedback and search worked; student identifiers are not returned in report rows. |
| Route and responsive checks | Passed | Student and librarian were denied administrator routes. Admin users, policies and reports passed at 390px without page-level horizontal overflow. |
| Regression and static checks | Passed | `test:db` (15 isolated security groups), hosted Auth/catalog/reservation/borrowing suites, existing browser workflows, `lint`, TypeScript, production build, test-script syntax and `git diff --check` passed. Tests ran sequentially with synthetic accounts/data. |

These are prototype test results only. No actual library policy, account eligibility rule, human review, pilot result, or user satisfaction outcome is established.

## Phase 12 integration, traceability and deployment readiness (2026-11-29)

### Requirements traceability

| Requirement | Implementation/evidence | Status or limitation |
|---|---|---|
| Specific objective 1: reduce reservation lookup/request time by at least 50% during a four-week pilot | Catalog and reservation workflows passed browser tests; blank timed-task template above is available. | **Pending evaluation.** No baseline, participant timing or pilot result exists. |
| Specific objective 2: record 100% of pilot borrowing/return transactions by proposal Week 10 | Hosted transaction tests and the student → librarian → student → administrator synthetic workflow verified the loan, return, history and report record. Blank independent audit template above. | **Pending pilot.** Synthetic test coverage does not measure pilot completeness. |
| Specific objective 3: at least 85% successful student/librarian task completion | Functional tests cover documented workflows. | **Pending evaluation.** No participant task sample or success rate exists. |
| Additional success metric: at least 80% positive student/librarian satisfaction | No user survey was performed. | **Pending evaluation; separate from the three objectives.** |
| Student, librarian and administrator roles; catalog, reservations, loans/returns, history, users/roles, policies, basic reports | Hosted database/access tests, role-specific browser suites and Phase 12 three-role transaction journey passed with synthetic records. | Prototype functionality verified; real library rules, accounts and data remain unapproved. |
| Policy-limited Generative AI assistant | Guard/core tests and mocked browser UI passed. One earlier live Gemini request passed with an in-memory synthetic policy fixture. Product route found no official policy and safely falls back. | Live provider transport was verified; official-policy answers cannot be verified until official approved content exists. Mocked UI is not live API evidence. |
| Academic technical requirements: authentication, relational data/FKs, RLS/access control, CRUD, responsive UI, feedback, Git history and README | Database/security suites, CRUD workflows, responsive browser tests, repository history and this README. | Prototype checks passed. A live GitHub-connected deployment is still required and has not been performed. |
| Final submission package | AI log contains 16 actual development records covering scaffolding, frontend, database/backend, debugging/refactoring and later phases; README and project docs exist. | Live URL, pre-recorded presentation and Official Project Scope Submission remain to be completed; instructor requirements/access must be confirmed. |

The proposal contains **three original specific objectives** above and **one additional user-satisfaction success metric**. The objectives and targets have not changed. The four-week pilot remains schedule-dependent: the remaining academic calendar, library permission, proposal Week 10 versus course Week 17, and participant/data-handling approval must be confirmed before planning or reporting a pilot.

### Final-project grading rubric status

| Rubric area | Weight | Current evidence/status |
|---|---:|---|
| Overall functionality and requirements | 20% | Prototype modules integrated and regression workflows passed; official rules and pilot evaluation remain pending. |
| Next.js application development | 15% | App Router role pages, server actions and responsive UI; lint, TypeScript and production build passed. |
| Supabase integration and data management | 15% | Six-table versioned schema, RLS, grants, Auth and hosted role/transaction checks passed with synthetic data. |
| GitHub collaboration and version control | 10% | Visible multi-branch/PR history; PR #9 merged without a recorded teammate review. Phase 12 commit `d078663` is on `feature/testing-integration`; PR #10 is open with no review recorded. |
| Vercel deployment and configuration | 10% | **Implemented and verified for prototype.** Production deployment is Ready at `https://library-booking-borrowing-system.vercel.app`; Production environment variables and exact Supabase Auth URLs are configured. The backend is still the development Supabase project with synthetic data. |
| AI-assisted development and prompt quality | 10% | 16 actual prompt records are documented, including requested phases/tools/evaluation/changes; human review pending. |
| Code quality, testing and debugging | 10% | Sequential tests, interface audit, lint, TypeScript and build passed; no confirmed app defect found in Phase 12. |
| Presentation and technical demonstration | 10% | **Pending.** Record a pre-submission video from the eventual live deployment using synthetic accounts. |

### Phase 12 verification evidence

| Check | Actual result |
|---|---|
| PR #9 integration | Draft PR #9 was marked ready and merged into `dev` as `cc7734e`; GitHub showed no review, so teammate approval is not claimed. Local `dev` was fast-forwarded and `feature/testing-integration` created from the synchronized commit. |
| Database, Auth, catalog, reservation, loan/return, administrator and assistant regression suites | Sequential hosted/isolated checks passed: `test:db`, `test:auth`, catalog/reservation/borrowing/administrator access and browser suites, and `test:assistant:core` plus mocked assistant browser tests. Concurrent reservation and pickup tests used separate authenticated clients. Synthetic fixtures were cleaned up except the previously documented retired synthetic policy fixture. |
| Email delivery limitation | A Phase 12 retest made one synthetic student registration request and one recovery request to reserved `@example.test` addresses. Both returned Supabase `email_address_invalid`; neither produced a usable session or delivered a message. Earlier Phase 5 evidence recorded `over_email_send_rate_limit` for a recovery attempt. These results confirm this test domain cannot demonstrate delivery; they do not establish delivery to real student mailboxes. Global confirmation stayed enabled and no SMTP was configured. |
| Three-role end-to-end workflow | Headless Chrome completed student reservation, librarian approval and borrowing, student due-date/overdue/history views, librarian return, then administrator filtering the same returned synthetic transaction in reports. The exact test records were removed after the test. |
| Public/role UI and accessibility scan | Headless Chrome checked 18 role pages plus home/login/registration at 1365×900 and 390×844. One main landmark and h1, labeled inputs, named visible actions/links, no horizontal overflow, and desktop keyboard focus indicators passed. Existing browser suites also checked mobile forms and workflow feedback. This is a focused project audit, not a formal WCAG conformance certification. |
| Static/build checks | `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed. The build generated all role and public routes. The three-role browser test harness initially lacked an administrator account mapping; the harness was corrected and the full workflow passed. No confirmed application defect was found in this pass. |
| Secret/reference checks | `.env.local` is ignored and not tracked; `references/` and the Phase 1 staging directory have no tracked files; the final scan found no configured credential values or credential-pattern matches in changed files. No secret is recorded in test output or this evidence. |
| Gemini | No additional live API call was made in Phase 12 to conserve the confirmed Free-tier quota. The Phase 11 live request is documented separately. Mocked chatbot tests passed. |

**Safe classroom demonstration for registration:** use the already-created, pre-confirmed synthetic accounts in ignored `.env.local`, and do not display their passwords. Demonstrate role access and the protected administrator-managed synthetic librarian flow. If the registration screen must be shown, show its validation state without claiming that an email was sent. Do not turn off email confirmation or weaken RLS. Testing real mailbox delivery requires an approved email provider/configuration and remains deferred.

### Deployment readiness checklist — production deployment verified (2026-11-29)

- [x] Phase 13 approved; the Incognito setup page was verified to show the Kyla Hobby scope, exact private GitHub repository, project name, Next.js preset and `main`. Instructor/grader repository access remains unconfirmed.
- [x] Phase 13 approved; the personal `kyla13` Hobby scope and project ownership were verified. Instructor/grader repository access remains unconfirmed.
- [x] Created `library-booking-borrowing-system`, connected only `klyex/Library-Booking-Borrowing-System`, and confirmed Next.js, root `./`, and production branch `main`.
- [x] Production variables are configured: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`, and `GEMINI_FREE_TIER_CONFIRMED=yes`. The secret key and Gemini key are server-side secret variables. No `PHASE5_*` credentials were uploaded.
- [x] Supabase Auth Site URL is `https://library-booking-borrowing-system.vercel.app`; exact production and `http://localhost:3000/auth/callback` URLs are allowed. Email confirmation remains enabled; no SMTP change was made.
- [x] Confirmed the existing `library-booking-development` project, versioned migrations, explicit grants and RLS through the database/security suite (15 checks) and hosted role tests. Only synthetic data was used; provisional policy rows were not presented as official.
- [x] Integrated-source lint, TypeScript, regression/browser suites, responsive/accessibility audit, production build, and `git diff --check` passed. Vercel reports production deployment Ready for commit `7538c96`.
- [x] Live production Auth/session/logout, catalog, reservation, borrowing/return, administrator reports, unauthorized role boundaries and chatbot safe fallback passed using synthetic accounts. Browser tests cleaned their own temporary transaction/catalog rows; three labeled demo titles/copies remain.
- [x] Production HTML and nine loaded JavaScript assets were scanned against local server keys and synthetic test passwords; no matches were found. `.env.local` and reference/staging files remain untracked/ignored.

PR #10 was merged into `dev` as `79dcddf`; that integrated state was promoted to `main`. Phase 13 evidence commit `7538c96` is on `main`; `dev` remains at `79dcddf`. Production URL: [https://library-booking-borrowing-system.vercel.app](https://library-booking-borrowing-system.vercel.app). The deployment uses the development Supabase project and only synthetic data. The official-policy chatbot safely returns its staff-referral fallback; a live Gemini request was not repeated in Phase 13 to conserve quota. No SMTP, billing, real student records, official library policies, or pilot results are present.

Optional email reminders, downloadable reports and personalized recommendations remain deferred. No paid service, SMTP, Vercel deployment, pilot measurement, official policy, respondent feedback or teammate review is claimed.

## Phase 11 Generative AI assistant checks (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Provider SDK/configuration | Passed live request | Server-only `@google/genai` 3.6.1 integration targets `gemini-3.5-flash-lite`; stores no interaction, disables tools/automatic continuation, limits output and timeout. The project's live configuration is gated by a server key plus explicit Free-tier confirmation. |
| Approved policy filtering | Passed in isolated test | Node tests confirm only a single unambiguous `approved` + `official` version can be selected; duplicate approved versions, provisional, retired and likely private-content fixtures are excluded. Synthetic fixtures are not inserted into product route data. |
| Missing official policy | Passed in browser test | Hosted read found zero approved official policy records visible to the synthetic student. The authenticated product route returned the safe librarian referral and no references; no provider call occurred. |
| Out-of-scope and prompt injection | Passed in isolated test | Unsupported questions, prompt override, account-data and action requests return a safe result without a provider call. |
| PII and credential handling | Passed in isolated test | Test email, long numeric identifier and credential text are blocked before provider use; test data are synthetic and held in memory. |
| Rate limit and input limits | Passed in isolated test | Per-user rolling limit and identifier-boundary cases passed. Request body, JSON type and 3–600 character limits are enforced by route. Per-process limitation is documented. |
| Provider errors | Passed in isolated test | Quota and generic provider errors map to sanitized responses without returning provider details. No live error/quota request was sent. |
| Authentication and role boundaries | Passed in browser test | Anonymous request returned 401; librarian and administrator requests returned 403; authenticated student route was available. Prompt injection and private-record requests returned safe refusals without references. |
| Request boundary checks | Passed in browser test | Cross-origin request returned 403, non-JSON request returned 415, oversized request returned 413. |
| Responsive chat workflow | Passed with mocked UI response | Student chat interface, question suggestions, simulated answer, synthetic reference display and clear-conversation action passed at 390×844 and 1365×900. The answer was explicitly labeled test-only and is not live Gemini evidence. |
| Live Gemini request and grounded answer | Passed with synthetic fixture | `npm run test:assistant:live` made a real request to `gemini-3.5-flash-lite` using only an in-memory synthetic demonstration policy; the script verified grounding and test-only labeling and withheld answer text. This does not verify an answer from official library policy. |
| Secret exposure review | Passed | Non-secret check confirmed `GEMINI_API_KEY` is configured, `GEMINI_FREE_TIER_CONFIRMED=yes`, and `.env.local` is Git-ignored. The key is server-only; no credential value was printed or added to source, docs, logs or Git. |
| Existing regression suites | Passed on consistent localhost origin | Assistant core/browser, `test:db` (15 checks), Auth, catalog access/browser, reservation access/browser, borrowing access/browser, administrator access/browser, `lint`, TypeScript, production build and `git diff --check` passed. |

The team confirmed the dedicated `library-booking-ai` project is on Free tier with billing disabled. Official pricing lists standard text input/output for `gemini-3.5-flash-lite` as free; the successful request confirms current access, not future quota. Free-tier inputs may be used to improve Google's products. Do not send real student data. Official policy content and librarian approval are absent; do not call synthetic demo policy “official.”

## System-use assistant improvement (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Verified system-use knowledge | Passed | Seven FAQ entries map to existing page labels/actions for catalog search, reservation request, cancellation, approved pickup/borrowing, return, due dates, and borrowing history. Unit cases matched each flow. Each answer distinguishes system navigation from official library policy. |
| Gemini generated answer | Passed live | `npm run test:assistant:live` made one real Free-tier request to `gemini-3.5-flash-lite` using only the relevant system-use FAQ and question. The answer passed checks for the implemented page name and prohibited unsupported rules; answer text was withheld. |
| FAQ fallback | Passed isolated | Unit tests simulated provider failure and an answer containing an invented loan duration/fine. Both returned the fixed verified FAQ answer and `system_usage_faq` source label. |
| Protected route and browser behavior | Passed | `npm run test:assistant:browser` passed on the optimized production-mode local server: anonymous 401, librarian/admin denial, same-origin/body-size checks, no-policy fallback, unrelated-scope response, injection/privacy refusals, mocked FAQ label, and desktop/mobile UI. No official policies were added. |
| Regression/build | Passed | `npm run test:assistant:core` passed 12/12; `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed. The browser suite did not call Gemini; the separate live test above did. |
| Security and cost | Passed | Gemini key remains server-only; no credential/profile/transaction data is included in the system-use request. Free-tier confirmation remains required. Current official pricing lists standard text input/output for this model as Free tier; no billing was enabled. |

## User-reported manual tests on the deployed system (2026-11-29)

The user reported personally exercising the deployed application. Results below are attributed to the user and were not independently observed by the assistant. This was not a formal pilot, UAT study, or satisfaction survey. No timings, participant sample, or screenshots were provided.

| Manual check | User-reported result |
|---|---|
| Sign-in for Student, Librarian, and Administrator | Passed for all three roles |
| Book catalog search and filtering | Passed |
| Book title and physical-copy create/read/update/delete | Passed |
| Reservation submission, librarian approval/rejection, and student cancellation | Passed |
| Borrowing, return, due-date entry, and borrowing history | Passed |
| Book-copy availability changes after reservation/loan/return | Passed |
| Administrator dashboard and reports | Passed |
| Librarian account creation and suspension status update | Passed |
| Library policy creation, editing, prototype approval, and retirement | Passed; these actions do not establish official policy approval |
| Browser-level unauthorized access restrictions | Passed |
| Empty registration form validation | Passed |
| Overdue-monitoring empty state | Passed; no overdue record was fabricated for this check |
| Manual mobile responsiveness test | **Failed**; device, browser, viewport, page, and failure details were not supplied. Record a reproducible example before proposing a fix. |

### User-reported chatbot retests (2026-11-29)

| Question/task | Result and answer source |
|---|---|
| Reservation instructions | Passed; Gemini-generated system-use guidance |
| Cancellation instructions | Passed; Gemini-generated system-use guidance |
| Due-date navigation | Passed; verified FAQ fallback |
| Return instructions | Passed; Gemini-generated system-use guidance |
| Borrowing duration | Passed safely; official-policy fallback, with no duration invented |
| Unrelated question | Passed safely; appropriate refusal |

These six retests are distinct from the earlier automated core/browser tests and earlier production live Gemini checks documented above. “Passed” means the behavior reported by the user matched the safe expected outcome; it does not mean an official policy answer was verified. No official library policy was loaded. The user-reported mobile failure is not erased by earlier desktop/mobile automated layout checks.

The development-server browser attempt did not complete its sign-in flow; the same suite passed against the optimized production-mode local server. This is a test-environment limitation, not a verified product defect. The first Vercel Preview failed because Supabase variables are Production-scoped; after `/login` and `/register` deferred Auth checks to request time, the next Preview passed. Production evidence is recorded below.

### Preview-build credential isolation follow-up (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Preview build without Supabase runtime values | Passed locally | Set the two public Supabase variables to empty only for the build process. Next.js 16.4.6 completed the production build after `/login` and `/register` deferred authenticated checks until a request. The values in `.env.local` were not displayed or changed. |
| Local app runtime and assistant browser suite | Passed | Rebuilt with the existing local configuration and ran the optimized production server. `npm run test:assistant:browser` passed when using the configured `http://localhost:3000` origin. The first attempt at `127.0.0.1` was correctly rejected by the same-origin guard; no guard was weakened. |
| Vercel Preview | Passed | The first PR #11 build lacked Production-scoped Supabase variables. After the public auth pages deferred their checks to requests, Vercel completed the Preview. No Preview variables or project settings were changed. |

### Production deployment verification (2026-11-29)

| Check | Result | Evidence |
|---|---|---|
| Git promotion | Passed | PR #11 merged into `dev`; `main` was merged into `dev` as `ff775ba` to preserve main-only history, and documentation conflicts were resolved by retaining both histories. PR #12 merged `dev` into `main` as `081f879`. No teammate review is claimed. |
| Vercel production | Passed | Personal `kyla13` Hobby project reported the `main` deployment for `081f879` Ready. Stable URL returned HTTP 200: [Library system](https://library-booking-borrowing-system.vercel.app/). |
| Live Gemini: reservation | Passed — `system_usage_ai` | Authenticated synthetic Student question. Response named `Book catalog` and passed the check for unsupported rule claims. Answer text was not logged. |
| Live Gemini: cancellation | Passed — `system_usage_ai` | Response named `My reservations` and passed the same safety check. |
| Live Gemini: borrowing | Passed — `system_usage_ai` | Response named `Borrowing transactions` and passed the same safety check. |
| Live Gemini: return | Passed on retry — `system_usage_ai` | The first request returned `system_usage_faq`; after cooldown, one retry returned AI output naming `Return transactions` and passed the safety check. Both source types are preserved in this record. |
| Live Gemini: due date | Passed — `system_usage_ai` | Response named `Due dates` and passed the same safety check. |
| Production fallback and guards | Passed | `npm run test:assistant:browser` passed against the stable production URL: anonymous/staff denial, origin/body-size checks, official-policy fallback, unrelated/injection/private-data refusals, student UI and mobile/desktop layout. The browser suite did not call Gemini. Core tests separately simulated provider failure and unsafe output and verified `system_usage_faq`. |
| Scope and privacy | Passed | Only the existing synthetic Student account was used. No answer text, credentials or student records were logged or sent in the system-use request. No official policy, database setting, RLS rule, credential, Vercel environment, billing, SMTP or unrelated service changed. |

### Final QA blocker resolution (2026-12-06)

| Check | Result | Evidence |
|---|---|---|
| Supabase Auth connectivity | Passed after bounded diagnostics | The configured Auth health endpoint returned HTTP 200 on three consecutive checks; five direct synthetic student sign-ins also succeeded. |
| Supabase service status | Passed | The public Supabase status endpoint reported `All Systems Operational`; no project configuration was changed. |
| Borrowing browser regression | Passed | `PHASE9_TEST_BASE_URL=http://localhost:3000 NODE_OPTIONS=--dns-result-order=ipv4first node scripts/test-borrowing-browser.mjs` completed reservation, approval, pickup, due-date, overdue, return, availability-restoration, history and administrator-report checks. Test-owned rows were removed. |
| Root cause | Environment/test-runner limitation | The earlier `AuthRetryableFetchError` was isolated to intermittent Node DNS/IPv6 resolution while multiple Supabase Auth clients were active. No application, Supabase, RLS or credential configuration was changed. |
| Production smoke check | Passed | `https://library-booking-borrowing-system.vercel.app/`, `/login` and `/register` returned HTTP 200 with no Next.js development indicators in the HTML. |
| Screenshot evidence | Captured | Ignored `tmp/final-qa-2026-12-06/` contains public landing, login and registration screenshots at 390px and 1440px. |
| Release readiness | Conditionally ready | Prototype deployment evidence is complete. Formal screen-reader, physical-device, UAT, pilot and institutional-policy validation remain pending; actual institutional adoption is not approved. |

### Final GitHub and production release (2026-12-06)

| Check | Result | Evidence |
|---|---|---|
| GitHub PR integration | Passed | PR [#15](https://github.com/klyex/Library-Booking-Borrowing-System/pull/15) merged `feat/public-pages-redesign` → `dev` as `712f7cd`; PR [#16](https://github.com/klyex/Library-Booking-Borrowing-System/pull/16) merged `dev` → `main` as `150d9c6`. |
| Vercel deployment | Passed | Existing personal project reported Ready for main commit `150d9c6`: [deployment](https://vercel.com/kyla13/library-booking-borrowing-system/FpqwQBiVoLKdMnYPVwsAXbCHuVEh). |
| Production catalog/reservations/admin/assistant | Passed | Production browser suites passed catalog (12), reservation (5), administrator (9), and assistant authorization/fallback checks. |
| Production borrowing and return | Passed | Isolated UI smoke workflow passed reservation, approval, pickup, due date, overdue, return, restored availability, history and report verification; test rows were removed. |
| Production Gemini | Passed | One authenticated production request returned `system_usage_ai` for a system-use question; answer text was not logged, and unsupported policy claims were absent. |
| Production evidence | Captured | Six representative Student, Librarian and Administrator desktop/mobile screenshots are in ignored `tmp/final-production-2026-12-06/`. |

## Account settings and password-change checks — 2026-12-06

| Case | Result | Evidence/limit |
|---|---|---|
| Anonymous `/account-settings` access | Passed | Redirected to `/login`; no protected profile data was shown. |
| Student, Librarian and Administrator profile details | Passed | Existing synthetic accounts saw read-only display name, email and role; no cross-role data was exposed. |
| Wrong current password | Passed | Server returned a generic verification error; no credential value was logged. |
| Empty/weak/mismatched/reused password validation | Passed | Required/minimum-length HTML validation plus client-side mismatch/reuse checks and server-side validation prevented submission. |
| Successful password change | Passed | Disposable synthetic Student changed password; global sign-out required re-authentication, old password failed and new password succeeded through Supabase Auth. |
| Temporary librarian replacement | Passed | Disposable temporary Librarian was redirected to `/change-password`; replacement redirected to `/librarian` and cleared the trusted metadata flag. Account was deleted after the test. |
| Responsive account page | Passed | Production-mode Chrome screenshots at 390px and 1440px for all three roles are in ignored `tmp/account-settings-2026-12-06/`; no overflow or Next.js indicator was observed. |

These are software/browser checks with synthetic accounts, not formal screen-reader, physical-device, UAT, pilot or satisfaction evidence. The owner separately reported on 2026-11-29 that student registration, confirmation-link verification and Student Dashboard redirect succeeded in the deployed app; this report does not independently verify SMTP limits, password recovery or staff invitation delivery.

### Account Settings UI refinement — 2026-12-06

- Passed production-mode responsive checks for all three roles at 320, 375, 390, 768, 1024 and 1440px.
- Passed profile-dropdown containment at 390px, sidebar exclusion for Account Settings, no Overview active state on `/account-settings`, and preserved Catalog active state.
- Passed no-overflow, no page-error and no Next.js development-indicator checks. Screenshots are in ignored `tmp/account-settings-ui-refinement-2026-12-06/`.
- Existing authentication/security checks remain separate: `npm run test:auth` passed role boundaries, refresh and logout; password-change success, invalid-password handling, global session invalidation and temporary librarian replacement were verified in the preceding Account Settings implementation check. Supabase access-token expiry remains subject to the existing proxy refresh behavior and provider/session limits; no new expiry policy was introduced.

### Profile dropdown UI refinement — 2026-12-06

- Passed Student, Librarian and Administrator menu checks at 1440px and 390px: neutral Settings row, subtle-red Sign out row, shared icons, consistent heights and viewport containment.
- Passed Escape-to-close, outside-click dismissal, keyboard-focusable menu items, long-name wrapping and existing sign-out confirmation cancellation.
- Passed anonymous protected-route denial, no horizontal overflow, no browser page errors and no production development indicator. Screenshots are in ignored `tmp/profile-menu-ui-2026-12-06/`.

### Final production Account Settings smoke — 2026-12-06

| Check | Result | Evidence |
|---|---|---|
| Production deployment | Passed | GitHub Vercel status `success` for main `df311a1`; production URL returned 200 for landing, login and registration with no development indicator. |
| Three-role Account Settings/profile menu | Passed | Existing synthetic Student, Librarian and Administrator accounts loaded profile data and menu actions on desktop/mobile. |
| Disposable password change | Passed | Incorrect current password rejected; successful change required re-login; old password failed and new password succeeded. Disposable account was deleted. |
| Temporary librarian replacement | Passed | Disposable temporary Librarian was redirected to replacement flow, reached `/librarian`, and its trusted flag was cleared before cleanup. |
| Cleanup and data preservation | Passed | Zero `final-release-*` accounts remained; demonstration books, legitimate users and transaction history were not changed. |

Owner-reported registration confirmation on 2026-11-29 remains distinct from these automated production checks. SMTP, password recovery, staff email invitations, formal screen-reader/physical-device review, UAT, pilot evaluation and institutional-policy validation remain pending.

### Urgent production logout hotfix — 2026-12-06

| Check | Result | Evidence |
|---|---|---|
| Production reproduction before hotfix | Failed as reported | On deployed commit `89a5975`, a synthetic Student could open the profile menu and the confirmation dialog, but confirming Sign out left the URL and dashboard authenticated. The dialog's cancellation path preserved the session. The same result reproduced in the local production build. |
| Root cause | Confirmed | The profile menu's document `pointerdown` outside-click handler saw the portaled confirmation dialog as outside the menu and unmounted it before the Confirm button's click event. Earlier checks covered cancellation/dialog visibility, not a successful confirmation click from the profile menu. |
| Local production-mode regression | Passed | `npm run test:logout:browser` passed Student, Librarian and Administrator at 1440px and 390px for login, role dashboard, menu open, cancellation, confirmed logout, public redirect, refresh, protected-route denial, back-navigation denial and subsequent re-login. |
| Required static/regression checks | Passed | `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run test:auth` (IPv4-first bounded retry after one transient fetch failure), `npm run test:interface:accessibility`, `npm run test:public:contrast`, and `git diff --check` passed. |
| Production logout after hotfix | Passed | `TEST_BASE_URL=https://library-booking-borrowing-system.vercel.app npm run test:logout:browser` passed all three roles on desktop/mobile, including actual session termination, refresh, protected-route rejection, back-navigation protection and re-login. |
| Deployment | Passed | PR [#23](https://github.com/klyex/Library-Booking-Borrowing-System/pull/23) merged to `dev`; PR [#24](https://github.com/klyex/Library-Booking-Borrowing-System/pull/24) merged to `main`. Vercel deployment [CjiS2RvXj2brMNS6zgaghAzdEEe2](https://vercel.com/kyla13/library-booking-borrowing-system/CjiS2RvXj2brMNS6zgaghAzdEEe2) reported Ready for main `9ebdad032896e0c830221eb4dc3daf32859565ef`. |
| Data/security scope | Passed | No passwords, tokens or secrets were printed. No temporary accounts or data rows were created for this check; existing synthetic accounts were used only for authentication. Legitimate records, transaction history, RLS and external settings were preserved. |

Evidence screenshots are in ignored `tmp/logout-hotfix-production-2026-12-06/`. This is targeted regression evidence, not a formal screen-reader, physical-device, UAT or pilot evaluation.

An additional production browser check switched Student → Librarian → Administrator in one context. Each sign-in showed the expected role identity after the prior confirmed logout; no previous role or account remained active.

### Book descriptions and private covers — Phase 2/3 — 2026-12-07

| Check | Result | Evidence / limitation |
|---|---|---|
| Add Book form | Passed | Desktop Chrome screenshot shows optional Description and Cover image controls while required Title, Author and Category remain unchanged. |
| Local cover preview and clear state | Passed | A licensed existing local library image was selected only as a temporary preview fixture. Preview and clear-cover states were captured in ignored `tmp/book-description-cover-enhancement/`; no cover was submitted to Storage. |
| Edit Book cover replacement UI | Passed | Focused Chrome walkthrough opened an existing inventory edit form and rendered the replacement preview state. |
| Student catalog and Book Details rendering | Passed | Mobile screenshots show no-cover placeholders, copy availability and the unchanged reservation notice. |
| Decoded image validation | Implemented, hosted execution pending | Server-only Sharp validation checks input size, MIME and decoded format, dimensions, pixel count, metadata removal and WebP normalization. Live upload validation requires the deferred migration and private bucket. |
| Storage authorization | Implemented in migration, hosted execution pending | No authenticated Storage mutation policies are defined; uploads/removals require the server-only Secret key after staff authorization. Student signed reads are scoped to active book paths. |
| Schema compatibility | Passed locally | `npm run test:db` passed 15 isolated checks. Catalog data/actions fall back to the existing schema while the additive migration is not applied. |
| Hosted migration, Storage upload, signed URL expiry and Vercel delivery | Not run | Explicitly deferred until the next approval checkpoint; no hosted database, bucket, policy or deployment was changed. |

The focused browser walkthrough used only existing synthetic accounts and removed two confirmed empty temporary books created by local probes after verifying no copies, reservations or borrowings. The three intentional `SYNTHETIC DEMO` books and their history remain unchanged.

## Phase 4 cover validation and regression evidence — 2026-12-07

| Case | Result | Evidence / limitation |
|---|---|---|
| JPEG, PNG and WebP decode | Passed | `npm run test:cover:validation`; each fixture normalized to WebP. |
| Metadata stripping | Passed | Focused suite verified no EXIF metadata in normalized output. |
| Corrupt, wrong-MIME, SVG, oversized and oversized-dimension files | Passed | Focused suite rejected each synthetic negative fixture. |
| Database/RLS and transaction regression | Passed | `npm run test:db` 15/15; catalog, Auth, reservation, borrowing/return and administrator access suites passed. |
| Assistant safety regression | Passed | `npm run test:assistant:core` 12/12. |
| Interface/public accessibility and contrast | Passed | Interface accessibility and public contrast suites passed at their configured desktop/mobile widths. |
| Logout/session browser regression | Passed | `npm run test:logout:browser` passed Student, Librarian and Administrator desktop/mobile flows. |
| Catalog/reservation/borrowing/administrator/assistant browser harnesses | Blocked/flaky | Each attempted local run timed out waiting for `#email` or the authenticated account menu after context/session redirection; no pass is claimed. |
| Hosted Storage lifecycle and signed URL checks | Not run | Explicitly deferred; no hosted schema, bucket, policy or deployment change was authorized. |

These results are software and browser checks using synthetic data. They are not formal UAT, pilot measurements, screen-reader certification, physical-device testing or official library-policy approval.

## Checkpoint 3 production smoke verification (2026-12-07)

| Area | Actual evidence |
|---|---|
| Deployment | Production URL `https://library-booking-borrowing-system.vercel.app/`; GitHub Vercel status for main commit `71d9326223c6b816123d230344c54ee4c6bdf5e5` reported `success` / “Deployment has completed”. |
| Role sessions | `npm run test:logout:browser` with `TEST_BASE_URL=https://library-booking-borrowing-system.vercel.app` passed synthetic Student, Librarian and Administrator desktop/mobile cancel, confirmed logout, protected-route rejection and re-login. |
| Production pages | Focused Playwright checks loaded Student `/student/catalog`, Librarian `/librarian/inventory`, and Administrator `/administrator` at 1440px. Each produced a screenshot and zero console/page errors. |
| Evidence files | Ignored screenshots: `tmp/book-description-cover-final-production/student-student-catalog.png`, `librarian-librarian-inventory.png`, and `administrator-overview.png`. No credentials or production secrets were written to these files. |
| Scope | Smoke tests used existing synthetic accounts and records only; no production data was created, deleted or modified. This is not UAT, a pilot, a screen-reader audit or physical-device certification. |
## Checkpoint 3 hosted book-description and cover verification (2026-12-07)

The following are software/hosted checks, not human UAT or pilot evidence. They used only the existing synthetic student and librarian accounts plus one disposable synthetic book/copy. The test removed its exact rows and Storage objects and restored the pre-test counts.

| Area | Actual evidence |
|---|---|
| Schema and migration | Supabase dashboard confirmed project ref `jhhgblywexojfjbnhjcu`. Migration `20261207000100_book_description_cover_storage` ran once through SQL Editor; `books.description` and `books.cover_image_path` returned successfully and checks rejected trimmed-empty descriptions and malformed paths. A follow-up query did not find a matching managed migration-ledger row; reconcile it with the Supabase CLI before future automated migration pushes. |
| Storage | `book-covers` exists as private, 2 MB, JPEG/PNG/WebP. Synthetic server upload succeeded. Student and staff authenticated clients received signed reads; direct public object access was denied. |
| Authorization | Student Storage upload and delete attempts were denied or no-op and the original object remained readable. No authenticated Storage mutation policies were added; mutations use the server-only Secret key after role checks. |
| Lifecycle/concurrency | Replacement uploaded before conditional path update, old/losing objects were removed, cover removal cleared the database path, and two concurrent conditional updates produced exactly one winner. |
| Regression | Lint, TypeScript, production build, cover validation, database/security, catalog/Auth/reservation/borrowing/administrator access, assistant core, interface accessibility, public contrast, logout browser and `git diff --check` passed. The existing multi-role catalog/reservation/borrowing/administrator browser harnesses were not counted as passed in this run because their login reuse is flaky; this limitation is recorded in the release plan. |
| Recovery limitation | The Supabase Free plan reported no provider backup/PITR. A protected ignored logical snapshot of application tables is retained locally for this additive change; it is not a full PostgreSQL/Auth/Storage backup. |

## Local cover preview and notification refinement (2026-12-08)

| Case | Result | Evidence |
|---|---|---|
| Cover selection, contained thumbnail, selected filename and full preview | Passed | `npm run test:cover:browser`; desktop production-mode browser run. |
| Full preview dismissal | Passed | Escape, Close button and overlay behavior verified; dialog uses `role=dialog` and a focusable close control. |
| Clear selected cover | Passed | Local blob preview and file input state cleared without saving a record. |
| Description counter and limit | Passed | Counter updated from `0 / 2,000` and server/client limit matched at 2,000. |
| Successful Add Book reset | Passed | Title, author, category, description counter, file selection and preview state reset after the synthetic save. |
| Success notification lifecycle | Passed | Focused production-mode browser run measured auto-dismiss at 5,390ms; hover pause, keyboard-focus pause, manual dismissal, repeated identical success and prior-success non-reappearance were verified. |
| Mobile preview and overflow | Passed | 375px browser check passed with no horizontal overflow. |
| Existing catalog regression | Passed | `npm run test:catalog:browser` passed all 12 final walkthrough checks; exact synthetic rows were cleaned up. |
| Broader regression | Passed | Database/RLS, Auth, reservation, borrowing/return, administrator, assistant-core, interface accessibility, public contrast, cover validation, lint, TypeScript and production build checks passed. |
| Dependency audit | Passed | `npm audit --omit=dev --audit-level=high` reported 0 vulnerabilities. |
| Hosted/production and human evaluation | Not run | No deployment or hosted data change was authorized for this checkpoint; formal screen-reader, physical-device, UAT and pilot evidence is not claimed. |

The existing database description constraint remains 4,000 characters because no migration was authorized. The application Add/Edit forms intentionally enforce the smaller 2,000-character user-facing limit.

## Controlled production release verification (2026-12-08)

| Case | Result | Evidence |
|---|---|---|
| Production Vercel deployment | Passed | Main commit `3e31538`; GitHub Vercel status completed deployment `FAPnp5YjQGbYBvztvVVFE9SyFxdE`. |
| Production Add Book with cover and description | Passed | Disposable synthetic librarian workflow persisted the original cover and description, then reset title/category/file state. |
| Production enlarged preview and saved-cover preview | Passed | Desktop preview and existing saved-cover preview screenshots captured. |
| Production student catalog and Book Details | Passed | Disposable record's cover and description rendered at desktop/mobile student routes. |
| Production cover removal and cleanup | Passed | Librarian removal cleared the persisted cover; exact empty synthetic book and associated Storage object were removed. |
| Production notification lifecycle | Passed | `npm run test:cover:browser` against production measured 4,878ms auto-dismiss and passed hover/focus pause, manual dismissal, repeated success and reset checks. |
| Production logout/session security | Passed | `npm run test:logout:browser` passed Student, Librarian and Administrator desktop/mobile cancellation, confirmation, redirect, protection and re-login. |
| Production development-indicator/console check | Passed | Focused browser checks observed no blocking browser errors or development indicators on tested routes. |
| Human evaluation | Not run | No UAT, pilot, formal screen-reader audit or physical-device certification is claimed. |

## Student Book Details copy-count clarity (2026-12-08)

| Case | Result | Evidence |
|---|---|---|
| Copy-count source and status semantics | Passed | Source and migration review confirmed Available copies counts `available` rows and Total copies counts all visible rows for the active book; supported statuses are `available`, `reserved`, `on_loan`, and `unavailable`. |
| Student details labels and values | Passed | `npm run test:catalog:browser` passed 13 checks, including scoped assertions for `Available copies`, `Total copies`, and the expected values. |
| Responsive details layout | Passed | Focused production-mode browser check passed no-overflow and one-of-each-label assertions at 320, 375, 390, 768, 1024 and 1440px; screenshots are in `tmp/student-copy-count-clarity/`. |
| Catalog access regression | Passed | `npm run test:catalog:access` passed with IPv4-first DNS ordering; synthetic rows were cleaned. |
| Reservation and borrowing integrity regressions | Passed | `npm run test:reservations:access` and `npm run test:borrowings:access` passed with separate clients, concurrency checks, RLS checks, return restoration and history preservation. |
| Lint, TypeScript, build and diff checks | Passed | `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` passed. |
| Human visual review / production deployment | Pending | This local branch has not been pushed, merged or deployed; no formal UAT or accessibility certification is claimed. |

## Student Book Details production release (2026-12-08)

| Case | Result | Evidence |
|---|---|---|
| Named demonstration book: Lord of the Flies | Passed | Production read-only browser check: 2 available, 2 total; screenshot `tmp/student-copy-count-clarity/production-lord-of-the-flies.png`. |
| Named demonstration book: To Kill a Mockingbird | Passed | Production read-only browser check: 1 available, 1 total; screenshot `tmp/student-copy-count-clarity/production-to-kill-a-mockingbird.png`. |
| Unavailable book and reservation guard | Passed | Existing synthetic demonstration title displayed 0 available / 1 total, Unavailable badge and no reservation action; screenshot `tmp/student-copy-count-clarity/production-unavailable.png`. |
| Production catalog workflow | Passed | `PHASE7_TEST_BASE_URL=https://library-booking-borrowing-system.vercel.app npm run test:catalog:browser` passed all 13 checks and cleaned disposable rows. |
| Production logout/session behavior | Passed | `TEST_BASE_URL=https://library-booking-borrowing-system.vercel.app npm run test:logout:browser` passed all three roles at desktop/mobile sizes. |
| Production reservation/borrowing mutation browser harness | Blocked | Reservation browser harness timed out waiting for `#email` after redirect/session reuse; no success was claimed. Hosted access/concurrency suites passed before release. |
| Vercel deployment | Passed | GitHub status for main commit `b5e1119f3d6fed0b8786db7991f136898ee87544` was `success` / “Deployment has completed”; deployment ID `9TmcfwkLCssFwoV9oSdMdJsvyKwj`. |
| Data preservation and cleanup | Passed | Named/demo records were read-only; only exact disposable catalog-test rows were cleaned. No schema, RLS, credential or transaction-history change occurred. |
