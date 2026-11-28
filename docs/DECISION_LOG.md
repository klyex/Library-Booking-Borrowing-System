# Decision log

Status as of 2026-11-28. Prototype choices below are technical assumptions, not official library policies. Use synthetic data and label examples. Record approver and date when confirmed.

## Blocks application development or a dependent module

| ID | Decision | Current handling | Required owner |
|---|---|---|---|
| A01 | User authorization to initialize and implement | Phase 1 approved by user on 2026-11-28: Next.js initialization only. Phases 2–15 remain unapproved and out of scope. | User |
| A02 | Data model and role security | Design six proposal tables, foreign keys, constraints and RLS early; test with synthetic data. | Team |
| A03 | Reservation target | Prototype may provisionally reserve a physical copy. This is a technical assumption, not an approved policy. | Team documents; library confirms before live use |
| A04 | Reservation rules: eligibility, expiry, cancellation, duplicate handling | Keep configurable; use clearly labeled prototype values only where needed to test UI. Do not call them official. | Library approval for operational behavior |
| A05 | Borrowing rules: duration, limits, renewals, due/overdue handling and penalties | Keep configurable; no policy values inferred. AI never decides penalties. | Library approval before operational behavior |
| A06 | Account implementation | Prototype assumption: students self-register; staff accounts are created securely by an administrator. Students cannot assign roles. | Team implements securely; library confirms onboarding before real accounts |
| A07 | Historical transactions | Preserve borrowing and return history. Any later retention/archive rule is pending library confirmation. | Team and library |
| A08 | Data integrity | Prevent conflicting reservations and duplicate active loans with database constraints/atomic operations and tests. | Team |
| A09 | Reports | Prototype may provide basic administrator reports; exact fields pending library confirmation. | Team / library |
| A10 | AI provider | Gemini API is a candidate only. Verify availability, terms, limits, privacy implications and cost before selection. | Team |
| A11 | Include original reference documents in GitHub | Excluded from Git because the submitted proposal contains student names; do not upload unless the team reviews and approves inclusion. | Team; approval pending |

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
