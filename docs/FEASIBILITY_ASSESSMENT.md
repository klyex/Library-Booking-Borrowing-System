# Feasibility Assessment

## Library Book Reservation and Borrowing Management System

## 1. Purpose and Source Priority

This assessment reviews whether the proposed system can realistically be completed by three undergraduate IT students using AI-assisted development.

The submitted project proposal is treated as the official source of the system scope. Its objectives, users, required features, proposed database tables, Generative AI chatbot, technology stack, and measurable targets are retained. The Final Project Guidelines are treated as the source of mandatory technical, submission, and grading requirements. The Proposal Guide is used as supporting guidance for feasibility, project structure, risk planning, and measurement.

No requirement is removed or revised in this assessment. A change to the official scope would require a separate decision by the team and, when required by the Final Project Guidelines, formal submission to or approval from the instructor.

## 2. Overall Feasibility Conclusion

**Overall result: Feasible with important conditions.**

Three students can build the required web application with Next.js, Supabase, Vercel, GitHub, and a Generative AI API if the team starts with the mandatory features, divides work clearly, reviews AI-generated work, and tests each feature as it is completed. The chosen stack fits the proposed architecture and the technologies taught in the course.

The system is not a small CRUD project. It combines three user roles, physical book-copy tracking, reservations, borrowing and return workflows, role-based security, Row Level Security, reports, a policy-based AI chatbot, deployment, testing, research activities, and academic documentation. The main risk is schedule pressure rather than a basic technical impossibility.

The four-week pilot is **not yet confirmed as feasible**. The remaining academic calendar dates are not supplied in the Final Project Guidelines, the participating library is not yet confirmed, and permission, participants, baseline measurements, and approved policies are still needed. The team must confirm the actual dates for Weeks 10-18 before promising a four-week pilot.

## 3. Feasibility Rating Scale

| Rating | Meaning |
|---|---|
| Feasible | Reasonable for the team with normal planning and testing. |
| Feasible with conditions | Achievable only after stated decisions, permissions, or dependencies are resolved. |
| High risk | Achievable in principle, but likely to fail or be incomplete if not handled early. |
| Not yet assessable | Required information is missing. |

## 4. Original Objectives and Measurable Targets

### 4.1 Retained objectives

The general objective is to design and develop a web-based Library Book Reservation and Borrowing Management System that improves the efficiency, accuracy, and accessibility of library transactions through digital reservations, borrowing management, and Generative AI assistance.

The proposal contains three specific objectives and one additional user satisfaction success metric:

1. Reduce the average time required to check book availability and submit a reservation request by at least 50% compared with the observed manual process during a four-week pilot.
2. Digitally record 100% of borrowing and return transactions processed through the pilot system by the end of Week 10.
3. Achieve at least 85% successful task completion among participating students and librarians during the four-week pilot, measured through predefined usability tasks.
4. Achieve at least 80% positive user feedback, measured through a student and librarian survey.

### 4.2 Feasibility assessment

| Target | Feasibility | Conditions and evidence needed |
|---|---|---|
| 50% reduction in availability-check and reservation-request time | Feasible with conditions | The team needs a participating library, permission, a measured manual-process baseline, a consistent timed task, and enough pilot users. The result cannot be claimed before the pilot data exists. |
| 100% of pilot borrowing and return transactions recorded digitally by Week 10 | Feasible with conditions | The start and end dates of Week 10 must be confirmed. The library must agree which transactions are included in the pilot and must actually use the pilot system for those transactions. A manual fallback may still be required for failures. |
| At least 85% successful task completion | Feasible with conditions | The team must define the usability tasks, success criteria, participant groups, and calculation method before testing. |
| At least 80% positive feedback | Feasible with conditions | The survey questions, meaning of "positive," participant count, and collection method must be set before the pilot. |

These targets are measurable, but their baselines and measurement rules are not yet complete. The proposal correctly states that the targets remain proposed until observation and feasibility work is completed. The team must report actual results honestly, even if a target is not reached.

### 4.3 Schedule warning

The proposal uses a ten-week development plan and places pilot testing in Weeks 7-10. The Final Project Guidelines instead organize work around course Weeks 10-17 and leave the actual calendar dates blank. These two schedules have not yet been reconciled. A four-week pilot must not be assumed possible until the team and instructor confirm the remaining dates and the library confirms availability.

## 5. Required System Users and Features

### 5.1 Mandatory user roles from the proposal

| Role | Required responsibilities |
|---|---|
| Student | Register and log in, search books, request reservations, monitor reservation status, view active and previous borrowing records, and view return deadlines. |
| Librarian | Manage book inventory, approve reservations and borrowing requests, record loans and returns, and monitor overdue books and transaction records. |
| Administrator | Manage user roles, configure librarian-approved borrowing policies, and view system reports. |

The three roles are feasible, but authorization must be enforced in the backend and database. Hiding a button in the interface is not enough. A student must not be able to give themselves a librarian or administrator role.

### 5.2 Mandatory functional scope

The following items are mandatory because they appear in the official proposal or the Final Project Guidelines:

- Secure user registration, login, and logout, with authorization based on role.
- Student dashboard.
- Book catalog and search by title, author, category, or availability.
- Book reservation requests and reservation-status monitoring.
- Librarian approval of reservations and borrowing requests.
- Book pickup and loan recording.
- Return recording and book-copy status updates.
- Borrowing history, active loans, previous transactions, and due dates.
- Librarian dashboard for books, reservations, transactions, and overdue records.
- Administrator management page for user roles, borrowing policies, and reports.
- Generative AI library-assistance chatbot based on librarian-approved policies.
- Full Create, Read, Update, and Delete operations demonstrated through the application front end.
- An organized, responsive, usable interface with clear navigation and visible success and error feedback.
- A live deployment connected to GitHub, with correctly configured environment variables.
- A repository README explaining the system, local setup, and required environment variables.

**Feasibility: Feasible, but medium-to-high complexity.** The feature set is realistic for three students if the workflow rules are settled early and the team builds one complete transaction path before adding secondary screens. The complete path is: student login -> search -> reservation request -> librarian approval -> pickup and loan recording -> return -> status update.

### 5.3 Optional features

Only these features are identified as optional in the proposal:

- Email reminders.
- Downloadable reports.
- Personalized book recommendations.

These must not be started until all mandatory features, security controls, tests, documentation, and deployment work are stable. System reports are mandatory for the administrator; only making them downloadable is optional.

### 5.4 Functional decisions still unresolved

The proposal does not define the following operational rules. These are not new features, but the existing features cannot be implemented correctly until the participating library supplies or approves the rules:

- Who is allowed to register and how an account becomes authorized.
- Whether librarian or administrator approval is required for student accounts.
- How long a reservation remains valid and when it expires or is cancelled.
- Whether a title can be reserved when all copies are unavailable.
- Whether one reservation is for a title or a specific physical copy.
- How a copy is selected at pickup.
- Loan duration, renewal rules, maximum active loans, and overdue handling.
- Whether penalties exist and how the interface displays them. The AI must not determine penalties.
- Whether completed transaction records may be deleted, archived, or must be retained.
- Which reports the administrator must be able to view.
- The exact statuses for reservations, copies, and borrowings.

These decisions require the library's participation. They must not be invented by the development team or by AI.

## 6. Proposed System Architecture

### 6.1 Retained architecture

The proposal defines this architecture:

1. Students, librarians, and administrators use a web browser.
2. A Next.js application provides the user interface, dashboards, server-side Route Handlers, authorization checks, and business logic.
3. Vercel hosts the Next.js application and supports preview and production deployments.
4. Supabase provides PostgreSQL data storage, authentication, and Row Level Security.
5. The Next.js server calls a Generative AI API for the chatbot.
6. Git and GitHub provide version control, branches, pull requests, review, and deployment integration.

### 6.2 Feasibility assessment

**Rating: Feasible.** This architecture is appropriate for a student project and matches the proposed stack. It also aligns well with the course rubric and can earn the stated Next.js and Supabase bonus, although the exact bonus amount is unresolved in the Final Project Guidelines.

The architecture should remain simple. One Next.js application and one Supabase project are enough for the prototype. The AI provider must be called only from server-side code so its API key is not exposed to the browser. Supabase must remain the source of truth for users, books, copies, reservations, borrowings, and approved policies.

### 6.3 Important architecture dependencies

- Access to a GitHub repository for all three members.
- A Supabase project and access to its Auth, PostgreSQL, and Row Level Security features.
- A Vercel project connected to the GitHub repository.
- A selected Generative AI provider, model, API account, key, limits, and cost plan.
- Secure environment-variable configuration for local, preview, and production environments.
- Stable internet access for development, demonstrations, and pilot use.

## 7. Database Requirements and Relationships

### 7.1 Mandatory academic and proposal requirements

The Final Project Guidelines require at least three related tables with foreign keys. The proposal already identifies six application tables:

- `users`
- `books`
- `book_copies`
- `reservations`
- `borrowings`
- `library_policies`

Supabase Auth identities are stored separately from the application schema. The application `users` record therefore needs a secure connection to the authenticated identity.

### 7.2 Relationship feasibility

**Rating: Feasible with design decisions.** Six tables are manageable, but the proposal lists table purposes rather than a complete relational model. The exact keys, status values, required fields, and delete behavior still need to be designed.

The following relationships are a reasonable interpretation of the proposal, not a change to its requirements:

- An authenticated identity has one application user profile and role.
- One book title has one or more physical book copies.
- One student can create many reservation records.
- One student can have many borrowing records over time.
- A reservation must refer to a book title or a physical copy. The library must choose which rule applies.
- A borrowing must refer to the physical copy that was loaned.
- Librarian-approved policies are maintained as controlled records used by the application and chatbot.

### 7.3 Data integrity requirements

To avoid incorrect availability and transaction data, the design will need:

- Foreign keys between related records.
- Valid status values and allowed status transitions.
- Required dates and validation for reservation, loan, due, return, and update events.
- Protection against lending the same physical copy to two users at the same time.
- Protection against approving invalid or duplicate requests.
- A defined method for retaining or archiving transaction history.
- Test data that does not expose real student information.

The Final Project Guidelines require CRUD through the front end, but the proposal does not specify which historical records may be deleted. The team should demonstrate CRUD on an appropriate resource such as catalog records while asking the instructor and library whether transaction history should use archive or status changes instead of permanent deletion.

## 8. Generative AI Chatbot Integration

### 8.1 Retained requirement

The chatbot is a mandatory part of the approved scope. It must answer common questions about reservations, borrowing procedures, returning books, policies, and account navigation using librarian-approved information. It must not approve reservations, change borrowing records, determine penalties, or invent library rules.

### 8.2 Feasibility assessment

**Rating: Feasible with conditions.** A limited policy-based FAQ assistant is realistic. A broad chatbot that answers from general model knowledge would be harder to control and would not satisfy the stated safety approach.

The minimum practical design is a server-side chatbot that receives the relevant approved policy text with the user's question, instructs the model to use only that text, and directs the user to a librarian when the answer is absent or uncertain. The response must be shown as guidance, not as an official transaction decision.

### 8.3 Dependencies and unresolved decisions

- AI provider and model selection.
- Pricing, budget limit, request limit, and handling when the service is unavailable.
- The exact approved policy content and who may update it.
- How policy changes are published to the chatbot.
- Whether responses or feedback are stored and, if stored, how long they are retained.
- Which languages the chatbot must support. No language requirement is stated in the proposal.
- A test question set with expected answers approved by the librarian.

### 8.4 Required safeguards

- Keep the AI API key in server-only environment variables and never expose it with a public prefix.
- Send only the minimum data needed. Personal student and borrowing records should not be included in ordinary FAQ requests.
- Restrict the chatbot to approved policies and account-navigation guidance.
- Direct uncertain or unsupported questions to the librarian.
- Test responses against the approved policy set, including questions with no supported answer and attempts to make the chatbot ignore its instructions.
- Keep human review and document AI errors honestly.

The proposal's safeguards reduce risk but cannot guarantee correct AI output. This limitation must remain visible in testing and presentation claims.

## 9. Authentication, Authorization, and Data Security

### 9.1 Mandatory controls

The project must implement:

- Sign up, login, and logout at minimum.
- Role-based authorization for students, librarians, and administrators.
- Supabase Row Level Security or an equivalent application-level control.
- Students limited to their own reservations and borrowing records.
- Librarian and administrator access limited according to their stated responsibilities.
- Server-only storage of secret keys.
- Input validation and database constraints.
- Protection of personal information and borrowing records consistent with the proposal's stated Data Privacy Act responsibilities.

### 9.2 Feasibility assessment

**Rating: Feasible, but security is a high-risk area.** Supabase Auth and Row Level Security can support the required controls. The difficulty is writing and testing policies correctly for every operation and role.

The team should treat database policies as part of the main implementation, not as a final deployment task. Each protected table needs tests showing what an unauthenticated user, a student, a librarian, and an administrator can read or change. Privileged server credentials must never be sent to the client.

### 9.3 Manual and approval needs

The development team cannot independently decide whether the participating library has a lawful and acceptable process for collecting and using real student data. The library and instructor must approve the pilot process. The team must also decide how consent, test accounts, account removal, and retention of pilot data will be handled. This assessment does not claim legal compliance; it identifies controls required by the proposal.

## 10. Development Complexity and Dependencies

### 10.1 Complexity by area

| Area | Complexity | Assessment |
|---|---|---|
| Basic pages and navigation | Low to medium | Straightforward with Next.js and reusable components. |
| Catalog search and filtering | Medium | Feasible if the catalog data is available and fields are agreed. |
| Reservation workflow | Medium to high | Status rules and concurrency must be defined and tested. |
| Borrowing and return workflow | High | Physical-copy availability, due dates, returns, history, and invalid transitions must remain consistent. |
| Three-role authorization and RLS | High | A mistake could expose or allow changes to protected records. |
| Administrator policies and reports | Medium | Feasible after the library defines the required policies and reports. |
| AI chatbot | Medium | Feasible when limited to approved policy guidance; provider and test set remain unresolved. |
| Deployment and environment configuration | Medium | Standard for the stack, but account access and service limits must be confirmed. |
| Pilot and measurable evaluation | High and schedule-dependent | Requires outside participants, permission, baseline work, and sufficient calendar time. |
| Academic evidence and presentation | Medium | Manageable only if documentation is collected throughout development. |

### 10.2 Team feasibility

Three students can complete the system if all members contribute to implementation, review, testing, and documentation. The proposal assigns a project lead/system analyst, a full-stack developer, and a UI/UX designer/QA tester. Those lead responsibilities are useful, but the project is too large for only one member to write all production code or for only one member to perform all testing.

AI assistance can speed up scaffolding, database drafts, UI components, test drafting, debugging, and documentation. It does not remove the need to understand the code, verify database policies, test workflows, gather real evidence, or make library-policy decisions.

## 11. Testing and Evaluation Requirements

### 11.1 Mandatory testing and evidence

The Final Project Guidelines and rubric require a reliable application, tested code, systematic debugging, and honest AI documentation. The proposal also requires baseline observation, task testing, transaction-log review, and a satisfaction survey.

The project should therefore provide evidence for:

- Registration, login, logout, and unauthorized-access handling.
- Access rules for all three roles and all protected records.
- Catalog CRUD and search behavior.
- Reservation creation, approval, cancellation or expiry behavior once approved by the library, and invalid requests.
- Borrowing, due-date, return, overdue, and copy-availability updates.
- Prevention of conflicting loans or reservations.
- Responsive layouts and success and error feedback.
- AI answers that match approved policies, refuse unsupported answers, and refer users to the librarian.
- Production build and live-deployment behavior.
- The three original objective measures and the user-satisfaction target, if the pilot is approved and completed.

### 11.2 Practical test levels

These test levels are recommendations for satisfying the required reliability and rubric evidence without unnecessary complexity:

- Automated tests for important validation and status rules.
- Integration tests for database operations, authentication, and Row Level Security.
- End-to-end tests for the main student-to-librarian transaction flow.
- Manual usability tasks with participating students and librarians.
- A pilot results record that separates observed data from expectations.

### 11.3 Academic AI documentation

At least six AI prompt records are mandatory. Together they must cover at least:

- Initial project or page scaffolding.
- A frontend implementation task.
- A backend or database task.
- A debugging or refactoring task.

Each record must include the prompt, purpose, AI tool, evaluation of the response, and changes made before use. ChatGPT plus at least one of OpenAI Codex or Claude Code must be used and documented throughout development. Records should be captured when the work happens, not reconstructed at the end.

## 12. Deployment and Repository Requirements

### 12.1 Mandatory requirements

- A dedicated GitHub repository with meaningful incremental commits across the build.
- Clear, specific commit messages.
- Appropriate branching, pull requests, and teammate review to support the rubric.
- A live, publicly reachable deployment that the instructor can open and test.
- Vercel deployment for the retained stack, connected to GitHub.
- Correct environment variables in local, preview, and production environments.
- Working repository and deployment links at submission and presentation time.
- A README with the problem, users, core features, data model summary, local setup, and required environment variables.

### 12.2 Feasibility assessment

**Rating: Feasible with account and service checks.** GitHub and Vercel fit the planned workflow. The proposal correctly identifies that free-tier limits and Vercel Hobby eligibility must be confirmed before the team relies on a zero-cost deployment. Supabase free-tier limits, project inactivity behavior, backup options, AI API charges, and request limits also need checking when accounts are selected.

The application may be publicly reachable while still requiring login for protected content. The team will need safe instructor test accounts and must not place real credentials in the repository or README.

## 13. Alignment With the Final Project Grading Rubric

| Rubric criterion | Weight | Alignment and evidence needed | Feasibility |
|---|---:|---|---|
| Overall Functionality and Requirements | 20% | Complete all official proposal features as one integrated system with no major workflow defects. | Feasible with disciplined scope control. |
| Next.js Application Development | 15% | Effective routing, layouts, reusable components, responsive UI, and correct server/client structure. | Feasible. |
| Supabase Integration and Data Management | 15% | Reliable CRUD, Auth, Row Level Security, relationships, validation, and correct data handling. | Feasible but technically high risk. |
| GitHub Collaboration and Version Control | 10% | Regular commits by the team, branches, pull requests, reviews, and an organized history. | Feasible if started immediately and used consistently. |
| Vercel Deployment and Configuration | 10% | Stable production build, environment variables, GitHub-connected updates, and a working public URL. | Feasible with account and plan confirmation. |
| AI-Assisted Development and Prompt Quality | 10% | Responsible use of ChatGPT and Codex or Claude Code, at least six prompt records, evaluation, refinement, and understanding. | Feasible if documented throughout the project. |
| Code Quality, Testing, and Debugging | 10% | Modular code, repeatable tests, systematic debugging, and a reliable application. | Feasible but likely to suffer if testing is delayed. |
| Presentation and Technical Demonstration | 10% | A clear recorded demonstration from the live deployment, following the required order and accurately explaining the stack, AI work, GitHub, and deployment. | Feasible if evidence and a stable demo account are prepared early. |

The retained Next.js and Supabase stack aligns directly with the rubric and may earn bonus points. The exact bonus amount is left as an instructor placeholder in the Final Project Guidelines and must be confirmed rather than assumed.

## 14. Mandatory Academic Deliverables Beyond the Application

The team must also prepare:

- Live deployment link.
- GitHub repository link with visible history.
- AI-Assisted Development Documentation with at least six prompt records.
- README or brief project documentation.
- Official Project Scope Submission listing the title, description, and official modules covered.
- Pre-recorded presentation video demonstrated from the actual deployment, not slides alone.

The presentation must follow the required order: title; description; official modules; frontend and backend technologies; then GitHub integration and live deployment.

These deliverables are feasible, but they require ongoing evidence collection. They should not be treated as work that can safely be completed only after coding ends.

## 15. Tasks the AI Assistant Can Perform Independently Later

After this assessment is approved and implementation is authorized, the AI assistant can independently prepare or implement work that does not require real-world authority or confidential information, including:

- Draft the implementation plan and task breakdown.
- Draft the database schema and migrations for team review.
- Draft Row Level Security policies and security tests for team review.
- Build Next.js pages, components, forms, Route Handlers, and validation.
- Implement the catalog, reservation, borrowing, return, dashboard, policy, report, and chatbot interfaces according to approved rules.
- Write automated tests and test-data fixtures using synthetic data.
- Prepare deployment configuration, environment-variable templates without secrets, and README content.
- Review code, diagnose defects, improve structure, and explain generated code to the team.
- Prepare templates for usability tasks, result recording, prompt documentation, and presentation scripts.
- Check the implementation against the rubric and the approved requirements.

All AI-generated implementation and documentation still require team review, testing, and understanding.

## 16. Tasks Requiring Team Participation, Library Participation, or Instructor Approval

### 16.1 Team participation is required for

- Creating and controlling GitHub, Supabase, Vercel, and AI-provider accounts.
- Protecting and entering real API keys and credentials.
- Reviewing pull requests and demonstrating real collaboration.
- Evaluating AI outputs and recording what was changed.
- Running the application, performing manual tests, and confirming results.
- Recording the presentation video and explaining the team's work.
- Making official academic submissions.

### 16.2 Participating library involvement is required for

- Permission to observe, interview, and pilot.
- Current workflow and baseline measurements.
- Approval of borrowing, reservation, overdue, retention, and user-account rules.
- The official policies supplied to the chatbot.
- The required administrator reports.
- Suitable student and librarian participants.
- Pilot scheduling, orientation, task testing, and feedback.
- Decisions about real student data and the manual contingency process.

### 16.3 Instructor confirmation or approval is required for

- The actual calendar dates and remaining time for Weeks 10-18.
- Whether a four-week pilot is still expected and academically possible.
- Any future reduction or significant change to the approved project scope through the Official Project Scope Submission process.
- Any alternative deployment host if Vercel is not used.
- The exact Next.js and Supabase bonus amount.
- Interpretation of frontend CRUD deletion if historical transaction records should not be permanently deleted.
- Any acceptable adjustment to evaluation methods when library access or pilot time is limited.

## 17. Main Blockers, Risks, and Unresolved Decisions

| Priority | Blocker or risk | Effect | Required response |
|---|---|---|---|
| Critical | Remaining academic dates are unknown | The ten-week plan and four-week pilot may not fit before Week 17. | Confirm actual dates with the instructor before committing to the pilot schedule. |
| Critical | No participating library or formal permission is confirmed | Requirements, policies, baseline measurements, users, and pilot cannot be completed. | Secure a participating library and written or otherwise documented permission acceptable to the instructor. |
| Critical | Library workflow rules are unresolved | Reservation, borrowing, return, overdue, account, and report behavior cannot be implemented correctly. | Conduct approved interviews and obtain librarian decisions without inventing policies. |
| High | Database relationships and status transitions are incomplete | Conflicting loans, incorrect availability, or broken history may occur. | Finalize the data model and workflow rules before full feature implementation. |
| High | Row Level Security mistakes | Users could view or change unauthorized records. | Design RLS early and test every role and operation. |
| High | Scope is large for three students | Mandatory features or testing may remain incomplete. | Build mandatory end-to-end workflows first; do not begin optional features early. Any official scope change needs the required instructor process. |
| High | Pilot targets lack baselines and operational definitions | The team cannot validly claim results. | Define measures and collect approved baseline data before the pilot. |
| High | AI provider, model, policies, and test set are unselected | Chatbot work, cost, and evaluation cannot be completed reliably. | Select the service and obtain librarian-approved policy content and test answers. |
| Medium | Free-tier, backup, and hosting eligibility limits | Deployment may pause, lose data, exceed cost estimates, or violate plan terms. | Confirm current account limits and prepare an approved backup/export approach. |
| Medium | GitHub evidence starts late | The team may lose rubric points for collaboration and incremental progress. | Use branches, commits, pull requests, and reviews from the beginning. |
| Medium | AI documentation is reconstructed late | Required prompt evidence may be incomplete or inaccurate. | Record each qualifying AI interaction during development. |
| Medium | Real data is used too early | Privacy and data-quality risks increase. | Develop and test with synthetic data until the pilot process is approved. |
| Medium | Internet or AI service failure | The chatbot or whole web system may be unavailable during the pilot or presentation. | Provide clear errors, keep the manual contingency stated in the proposal, and rehearse the live demonstration. |

## 18. Recommendation Before Implementation Planning

The project should proceed to implementation planning only after the team reviews this assessment and records the following confirmations:

1. The instructor's actual calendar for Weeks 10-18 and whether the proposed four-week pilot can still occur.
2. The participating library and permission process.
3. The library's reservation, borrowing, return, overdue, account, retention, and report rules.
4. The exact database relationship choice for reservations: book title or physical copy.
5. The AI provider, model, budget limit, approved policy source, and chatbot test process.
6. The account owners and access arrangements for GitHub, Supabase, Vercel, and the AI service.
7. The pilot participants, baseline tasks, usability tasks, survey method, and data-handling approach.
8. The instructor's interpretation of the unresolved bonus amount and any CRUD or pilot questions.

Subject to these confirmations, the recommended decision is **proceed with the original scope, keep all optional features deferred, and plan the work around a complete secure transaction flow, continuous testing, continuous GitHub evidence, and continuous AI prompt documentation**.

