# Proposed Evaluation Revision — Pending Instructor Approval

> **Status:** This is a separate proposal for instructor review. The submitted proposal remains official. Do not change its objectives, targets, or four-week pilot requirement unless the instructor approves the revision.

## Original objectives and targets

The submitted proposal states one general objective and **three specific objectives**:

1. Reduce by at least **50%** the average time to check book availability and submit a reservation request, compared with the observed manual process during a **four-week pilot**.
2. Digitally record **100%** of borrowing and return transactions processed through the pilot system by the end of **Week 10**.
3. Achieve at least **85%** successful task completion among participating students and librarians during the four-week pilot, using predefined usability tasks.

The proposal separately lists **user satisfaction** as a success metric: at least **80% positive feedback** from a student and librarian survey. It is not a fourth specific objective.

The general objective remains: design and develop a web-based Library Book Reservation and Borrowing Management System that improves efficiency, accuracy, and accessibility through digital reservations, borrowing management, and Generative AI assistance.

## Proposed replacement evaluation (approval required)

If approved, replace the four-week pilot with short-term functional testing and User Acceptance Testing (UAT) using approved participants and synthetic demonstration records. Keep all three objectives, the three target percentages, and the separate satisfaction target. Change only the evaluation setting and timeframe as the instructor directs:

1. **Reservation time:** Compare the same scripted book-availability and reservation task using the existing manual process and the system. Retain the at-least-50% average-time reduction target. Measure the manual baseline before calculating the reduction.
2. **Borrowing and return records:** During the approved evaluation sessions, compare every borrowing and return transaction actually processed with the corresponding system records. Retain the 100% recording target. The revised time boundary (instead of proposal Week 10) needs instructor approval.
3. **Task completion:** Have participating students and librarians perform predefined tasks. Retain the at-least-85% successful completion target. Instructor approval is needed for participant recruitment, tasks, and evaluation timeframe.
4. **Satisfaction:** Use the separate questionnaire and retain the at-least-80% positive feedback target. Define the positive-response rule with the instructor before collecting responses.

### Why request a replacement

The team reports a submission deadline and proposes short-term testing because a four-week pilot may not fit the remaining academic schedule. The course guideline sets Week 17 for final presentation and Week 18 for final assessment, but actual calendar dates and remaining time have not been confirmed here. This is a request for approval, not evidence that a four-week pilot is impossible or has been waived.

### Original and proposed procedures

| Area | Submitted procedure | Proposed procedure (pending approval) |
|---|---|---|
| Reservation timing | Establish an observed manual baseline; compare availability-check and reservation-request time during a four-week pilot. | Time the same predefined manual and system task during approved short-term sessions; retain the 50% target. Record the actual baseline first. |
| Borrowing/return completeness | Review transaction logs during the pilot; target 100% of pilot transactions digitally recorded by Week 10. | Reconcile all borrowing and return transactions processed during approved sessions against system records; retain 100%. Revised period requires approval. |
| Task completion | Predefined usability tasks with students and librarians during the four-week pilot; target at least 85%. | Predefined UAT tasks with approved student and librarian participants; retain 85%. |
| Satisfaction | Student and librarian survey during the pilot; target at least 80% positive feedback. | Same separate satisfaction metric in a short-term survey; retain 80%, with the positive-response rule approved in advance. |

## Project scope remains unchanged

This evaluation request does not change the project title, general objective, three specific objectives, required features, three roles (Student, Librarian, Administrator), Generative AI chatbot, or proposed technology stack (Next.js, Supabase, Generative AI API, Git/GitHub, and Vercel). It does not add features or change library rules. The chatbot continues to require librarian-approved policy content. Synthetic records are for development and demonstration only, not official library data or policy.

## Approval and scheduling checklist

Instructor and, where applicable, participating-library approval are still pending for:

- Replacing the four-week pilot and changing the transaction-evaluation timeframe.
- Participant eligibility, recruitment, number of participants, consent, privacy, and session schedule.
- The task scripts, manual comparison procedure, satisfaction-response definition, and handling of incomplete tasks.
- Any formal change to the submitted proposal or Official Project Scope Submission. The final-project guide says to submit the separate Official Project Scope Submission if the official scope needs revision.

The team must confirm the remaining academic schedule and library availability before making calendar claims. Until approval is received, cite the original objectives and four-week pilot requirement as the official version. No pilot, UAT, respondent feedback, baseline, or target result is reported in this document.

## Evidence separation

Existing software checks (automated, browser, database/RLS, security, integration, and production deployment) are engineering verification evidence only. See [TEST_CASES.md](TEST_CASES.md) and [PROGRESS.md](PROGRESS.md). They do not demonstrate human task completion, user satisfaction, instructor approval, or User Acceptance Testing. The instruments in [EVALUATION_INSTRUMENTS.md](EVALUATION_INSTRUMENTS.md) are blank and contain no evaluation results.

## Guideline alignment

The IT415 Final Project Guidelines require a deployed application, authentication, at least three related tables, access control, frontend CRUD, proposal-aligned core features, responsive feedback, README/environment documentation, GitHub history, ongoing AI prompt records (at least six across required phases), and the listed Week 17 deliverables. They also provide the grading rubric. Those software and academic requirements remain separate from the proposed human evaluation. The final presentation is expected to use the deployed application and follow the guide's specified order.
