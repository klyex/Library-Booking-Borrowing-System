# System requirements

Source of scope: submitted proposal in `references/Library_Booking_System_Project_Proposal.docx`. Source of mandatory course requirements: `references/IT415-Final Project Guidelines.pdf`. The proposal guide supports the submitted plan. No requirement is changed here.

## Objectives and measures

General objective: improve efficiency, accuracy, and accessibility of library transactions through digital reservations, borrowing management, and Generative AI assistance.

The proposal has **three specific objectives**:

1. Reduce average time to check availability and submit a reservation by at least 50% against the observed manual process during a four-week pilot.
2. Digitally record 100% of borrowing and return transactions processed through the pilot system by the end of Week 10.
3. Reach at least 85% successful task completion among participating students and librarians during the four-week pilot, using predefined tasks.

An **additional success metric**, separate from those objectives, is at least 80% positive student and librarian survey feedback. Baselines, participants, and actual results are pending. The four-week pilot remains in scope but depends on the confirmed academic schedule and library permission. Proposal Week 10 and course Week 17 must be reconciled.

## Users and required capabilities

| Role | Capabilities |
|---|---|
| Student | Register/login, search by title/author/category/availability, request reservations, see status, own active and previous loans and due dates. |
| Librarian | Manage catalog and copies; approve reservations and borrowing requests; record pickup, loans and returns; monitor overdue records. |
| Administrator | Manage roles and librarian-approved borrowing policies; view system reports. |

Required pages: login/registration, student dashboard, catalog, reservations, borrowing history, librarian dashboard, administrator management. Required chatbot: guidance on reservations, borrowing, returns, policies and account navigation using approved information; it cannot approve, alter records, or decide penalties. Required transaction path: login → search → request → librarian approval → pickup and loan recording → return and status update.

Course floor: signup/login/logout; authorization; at least three related tables with foreign keys; Row Level Security or equivalent access control; front-end Create/Read/Update/Delete; responsive, usable pages with success/error feedback; live GitHub-connected deployment and environment configuration; README. Preserve historical transactions while demonstrating safe CRUD on an appropriate resource such as catalog records; confirm the instructor's interpretation of Delete.

Optional and deferred: email reminders, **downloadable** reports, personalized recommendations. Administrator viewable reports remain required.

## Quality and academic requirements

Use synthetic development data; enforce constraints, role access, and no conflicting reservation or duplicate active loan. Protect personal records and secrets. Test the full flow, failures, role boundaries, AI policy answers, and production deployment. Document at least six **actual** AI prompts across scaffolding, frontend, backend/database, and debugging/refactoring, including prompt, purpose, tool, evaluation, and edits. Use ChatGPT and at least one of Codex or Claude Code throughout development. Maintain meaningful GitHub commits and reviews. Submit live URL, repository URL, AI log, README, Official Project Scope Submission, and recorded presentation from the live application in the required order.
