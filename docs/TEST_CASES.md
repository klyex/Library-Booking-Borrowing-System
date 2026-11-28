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
| Hosted profile trigger migration | Passed | Target project confirmed; migration applied and version recorded; read-only query confirmed security-definer trigger, expected metadata field, and zero profile rows. |
| Authenticated student/librarian/administrator access, cross-user checks and session refresh | Pending | Requires human-created synthetic Auth accounts with passwords. No users currently exist in the project. |
| Staff invitation action | Implemented; live test pending | Server-side administrator check and protected role RPC are in place. `SUPABASE_SECRET_KEY` is not configured, and no invitation was sent. |

The hosted role-check script is `npm run test:auth`. It reads only the synthetic account variables in ignored `.env.local` and refuses email addresses outside the reserved `@example.test` domain. Do not use real student accounts.

These results are partial Phase 5 verification. Do not mark AUTH-01 through AUTH-03 complete until hosted role-specific sign-in, unauthorized calls, ownership isolation, logout and session behavior are tested with synthetic accounts.
