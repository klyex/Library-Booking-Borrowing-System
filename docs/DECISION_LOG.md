# Decision log

Status as of 2026-11-29. Prototype choices below are technical assumptions, not official library policies. Use synthetic data and label examples. Record approver and date when confirmed.

## Blocks application development or a dependent module

| ID | Decision | Current handling | Required owner |
|---|---|---|---|
| A01 | User authorization to initialize and implement | Phases 1–4 completed. User approved Phase 5 Authentication and Authorization on 2026-11-29. Later feature modules remain out of scope until their phase is approved. | User |
| A02 | Data model and role security | Six proposal tables, FKs, indexes, constraints, explicit API grants, RLS and protected transaction functions are implemented in the Phase 4 migration. Isolated and hosted metadata/API checks pass. | Team |
| A03 | Reservation target | Prototype migration targets a physical copy. This is a technical assumption, not an approved policy. | Team documents; library confirms before live use |
| A04 | Reservation rules: eligibility, expiry, cancellation, duplicate handling | Prototype allows one active request/approval per copy and cancellation by the requesting student before fulfilment. No expiry is implemented. Rules remain configurable/pending library approval. | Library approval for operational behavior |
| A05 | Borrowing rules: duration, limits, renewals, due/overdue handling and penalties | Due date is supplied by staff and validated as after loan time. No duration, limit, renewal or penalty is hard-coded. | Library approval before operational behavior |
| A06 | Account implementation | Student self-registration creates only a student profile. A verified administrator invites staff through a server-only Supabase Auth admin call, then uses `admin_set_user_role`. Client metadata is ignored for role assignment. Three disposable `.example.test` accounts and a server-only Secret key are configured only in ignored local `.env.local` for Phase 5 testing. | Team implements securely; library confirms onboarding before real accounts |
| A07 | Historical transactions | Preserve borrowing and return history. Any later retention/archive rule is pending library confirmation. | Team and library |
| A08 | Data integrity | Prevent conflicting reservations and duplicate active loans with database constraints/atomic operations and tests. | Team |
| A09 | Reports | Prototype may provide basic administrator reports; exact fields pending library confirmation. | Team / library |
| A10 | AI provider | Gemini API is a candidate only. Verify availability, terms, limits, privacy implications and cost before selection. | Team |
| A11 | Include original reference documents in GitHub | Excluded from Git because the submitted proposal contains student names; do not upload unless the team reviews and approves inclusion. | Team; approval pending |
| A12 | Supabase API grants and RLS | The development project has automatic API access grants for new tables disabled. Every future migration must explicitly configure the minimum required API grants and Row Level Security policies, and verify them before client access. No grants, policies or database objects are created in Phase 3. | Team |
| A13 | Phase 4 migration and remote target | Verified the existing healthy `library-booking-development` project and confirmed no pre-existing public tables or migration history. Applied the reviewed migration without reset/deletion and recorded its version. | Resolved in Phase 4 |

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

## Phase 5 technical handling

- Phase 5 is approved by the user (2026-11-29). The prototype uses Supabase email/password Auth, cookie sessions refreshed through Next.js 16 Proxy, and server role checks against `public.users`. Registration creates students only; staff invitation is an administrator-only server action. The database's existing `admin_set_user_role` remains the authority for assigning staff roles.
- The profile trigger migration accepts only a short `display_name`; it never reads a user-supplied role. No RLS policy, table grant, transaction constraint, or historical record behavior changed in Phase 5.
- `SUPABASE_SECRET_KEY` is a server-only requirement for staff invitations. A dedicated project Secret key exists and is stored only in ignored `.env.local`; the application uses it only for Supabase Auth Admin invitations after confirming the caller's database role. It is never used for table access and is absent from client code.
- The project owner bootstrapped only the disposable synthetic administrator profile after the user approved that action. The signed-in synthetic administrator then assigned the librarian role through the existing protected `admin_set_user_role` RPC. Student self-registration remains student-only; user metadata cannot grant a privileged role.
- Hosted Auth checks now pass for all three roles, including own-profile access, expected role visibility, student/librarian escalation denial, administrator self-role-change denial, allowed administrator assignment of another profile, session refresh, and logout. Anonymous profile access is denied. Authenticated access to other students' reservation/loan records and concurrency were not hosted-tested because the project contains no transaction fixtures.
- Invitation delivery test: user approved one invite to a reserved synthetic `.example.test` recipient. The administrator-only form returned its failure state and no Auth invite account was created. Supabase Auth shows email confirmation enabled and custom SMTP disabled. Do not change email settings or add an email provider without approval; repeat delivery testing only with a team-controlled test inbox or approved email sandbox. This blocks verifying staff invitations for production, not dashboard development. Library approval for official onboarding and staff eligibility remains separate.

## Phase 3 configuration record

User confirmed the existing `library-booking-development` project is on the Free plan, has the Data API enabled, and has automatic API access grants for new tables disabled. Do not create another project. Phase 3 is limited to local client utilities and environment setup; no database resources or external settings are changed. The configured URL and publishable key passed a read-only Auth health check (HTTP 200) on 2026-11-28. Use only the publishable key; secret keys must remain server-side and are not needed in this phase.

## Phase 4 provisional database behavior

The schema's copy-level reservation, active request hold, student cancellation, and staff-supplied due date are prototype technical assumptions. They are labeled in schema comments/docs and must not be presented as library policy. No synthetic fixtures are inserted into Supabase. The user approved Phase 4; its migration was applied to the verified project through Supabase SQL Editor and its version was recorded in the RLS-enabled `supabase_migrations.schema_migrations` table. Hosted checks found six RLS-protected tables, no `anon` table grants, 14 policies, required indexes, and an HTTP 401 for an unauthenticated Data API read. See `PROGRESS.md` for test evidence. Authenticated student/librarian/admin API tests and concurrent-session race tests remain for later phases; no users or book/policy data were created.
