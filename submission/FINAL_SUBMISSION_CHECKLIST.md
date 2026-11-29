# Final Submission Checklist

Based on the supplied IT415 Final Project Guidelines. “Ready” means documentation or software evidence exists; the team must still verify access and upload/submit items through the course's required channel.

## Week 17 deliverables

| Requirement | Status | Evidence / manual action |
|---|---|---|
| Live working deployment link | Ready; recheck on presentation day | [Live application](https://library-booking-borrowing-system.vercel.app). Production verification is documented in `docs/PROGRESS.md`; use synthetic accounts. |
| GitHub repository link and visible commit history | Link ready; instructor access pending | [Private repository](https://github.com/klyex/Library-Booking-Borrowing-System). Owner must invite instructor's verified GitHub identity; do not change visibility. |
| AI-Assisted Development Documentation (at least six actual prompt records, required phase coverage, prompt/purpose/tool/evaluation/changes; ChatGPT plus Codex or Claude Code) | Codex records prepared; ChatGPT tool evidence not found in current log | [`docs/AI_DEVELOPMENT_LOG.md`](../docs/AI_DEVELOPMENT_LOG.md). Team must confirm whether genuine ChatGPT use occurred and document it, or complete an actual ChatGPT task. Do not reconstruct prompts. |
| Brief project documentation / README (problem, users, features, database/data model) | Ready for team review | Root [`README.md`](../README.md). |
| Pre-recorded video in the guide's required order | Script prepared; recording pending | [`PRESENTATION_SCRIPT.md`](PRESENTATION_SCRIPT.md). The provided guide does not specify duration. Record the real deployed app, not slides alone. |
| Official Project Scope Submission (title, description, official modules covered) | Draft prepared; official form submission pending | [`OFFICIAL_PROJECT_SCOPE_SUBMISSION_DRAFT.md`](OFFICIAL_PROJECT_SCOPE_SUBMISSION_DRAFT.md). Transfer to the instructor's official form if separately supplied; submit via required channel. |

## Technical floor and grading evidence

| Guideline/rubric area | Status based on recorded evidence | Check before submission |
|---|---|---|
| Authentication and authorization | Implemented; hosted role/session checks recorded | Confirm demo access works; explain email-delivery limitation. |
| At least three related tables | Six application tables with relationships; schema tests recorded | Show schema summary, not secret dashboard values. |
| Role-appropriate data access | RLS, server role checks, constraints and security tests recorded | Do not demonstrate with real accounts. |
| Frontend CRUD | Catalog/inventory and administrator workflows tested | Demonstrate appropriate CRUD screens. |
| Proposal-aligned core features | Integrated student, librarian, admin and AI prototype workflows documented | Clearly label pending policy-dependent behavior and optional deferred features. |
| Organized, responsive UI and feedback | Automated desktop/mobile checks are documented; user reported a failed manual mobile-responsiveness check on 2026-11-29 | Known limitation: record device, browser, viewport, page, and exact failure. Do not claim mobile review passed solely from automated checks. |
| Deployment, GitHub connection, environment configuration | Vercel production Ready; private repository connected | Confirm live link works and owner grants instructor GitHub access. |
| README and environment-variable documentation | README lists names and safe setup guidance, no secret values | Ensure `.env.local` remains ignored; never upload test passwords. |
| Rubric: overall functionality (20%), Next.js (15%), Supabase/data (15%), GitHub (10%), Vercel (10%), AI documentation (10%), code/testing (10%), presentation/demo (10%) | Supporting evidence is organized in README, `docs/TEST_CASES.md`, `docs/PROGRESS.md`, and the AI log | Instructor assigns score; this checklist makes no grade prediction. |

## Pending and limitations

- Instructor approval to replace the four-week pilot remains pending. The original three objectives, targets, and separate satisfaction metric remain official.
- No baseline, pilot, UAT, respondent, user-satisfaction, or human task-completion results exist. Software tests are not user acceptance evidence.
- Participating-library permission, approved participant plan, and confirmed schedule remain pending.
- No officially approved policy content is loaded; questions about official library rules fall back to staff referral.
- The assistant now answers supported system-use questions with Gemini-generated guidance or a verified FAQ fallback. The user reported six retests on 2026-11-29; details and answer sources are in `docs/TEST_CASES.md`. Official-rule questions still use the policy fallback.
- User-reported manual test results cover role authentication and the implemented modules; the mobile-responsiveness test was reported failed. These results are not formal UAT, pilot results, or satisfaction data.
- Supabase confirmation/recovery email delivery to non-team addresses has not been demonstrated; SMTP remains deferred.
- Instructor private-repository access must be arranged by the owner after confirming the instructor identity.
- The original project proposal is unchanged. The proposed evaluation revision is separate and pending approval.

## Final team actions

- Confirm the actual three-person roster and speaker assignments; the submitted proposal says three members but names two proponents.
- Confirm and satisfy the guideline's ChatGPT plus Codex/Claude Code requirement with truthful tool records; the current project log contains Codex entries only.
- Confirm the instructor's exact video duration if any; the supplied guide does not specify one.
- Complete the Official Project Scope Submission using the course form and do not include the proposed pilot replacement as approved.
- Privately prepare synthetic demo credentials and test the end-to-end demonstration immediately before recording.
- Record and review the video in the exact course-guide order, then submit all required items through the designated course channel.
- Confirm presentation length with the instructor if a separate limit exists; none appears in the supplied guide.
