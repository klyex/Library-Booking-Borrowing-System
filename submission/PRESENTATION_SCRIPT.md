# Final Project Presentation Script and Recording Sequence

**Course guide check:** The provided IT415 Final Project Guidelines require a prerecorded presentation demonstrated from the deployed application (not slides alone) and specify the five-part order below. They do **not** state a video duration. Ask the instructor if a separate time limit applies. The script uses three speaking parts; map the project-team members to parts after confirming the full roster. The proposal names two proponents but describes a three-member team.

## Required opening order

### 1. Title — Speaker 1

“Hello. We are presenting our IT415 project, the Library Book Reservation and Borrowing Management System.”

### 2. Description — Speaker 1

“The project is a web application for students and library staff. Students can search for book availability, request a reservation, and view their borrowing records and due dates. Librarians manage book copies, reservation decisions, borrowing and returns. Administrators manage user roles, policy records, and basic reports. The AI assistant can explain verified steps for using the system. Questions about official library rules require librarian-approved policy information.”

“The proposal's general objective is to improve the efficiency, accuracy, and accessibility of library transactions through digital reservations, borrowing management, and Generative AI assistance. It has three specific objectives: reduce reservation task time by at least 50% against the observed manual process during a four-week pilot; record 100% of pilot borrowing and return transactions by Week 10; and reach at least 85% successful task completion during the four-week pilot. The proposal separately sets an 80% positive user-satisfaction metric. These outcomes have not been measured.”

### 3. Official modules covered — Speaker 1

“The modules in our submitted proposal are account access and role dashboards; the book catalog and inventory; reservations; borrowing and returns; administrator management; and the library AI assistant. Our current evaluation proposal asks the instructor whether short-term functional testing and UAT may replace the four-week pilot. That change is pending approval, so the submitted proposal remains official.”

## 4. Technologies used — Speaker 2

“Our frontend is Next.js App Router with TypeScript and Tailwind CSS. Supabase provides PostgreSQL, authentication, and Row Level Security. Vercel hosts the web app. GitHub stores the project history. The AI assistant calls Gemini only from the server for supported system-use questions. It uses a verified FAQ fallback when needed; official library-rule questions use a staff fallback when approved policy content is absent.”

“The browser sends requests to Next.js. The server checks the user session and role. Supabase database constraints and Row Level Security protect records. The assistant is separate from transaction operations and cannot reserve, lend, return, or modify books.”

## 5. GitHub integration and deployment — Speaker 2

**Screen:** Open the private GitHub repository, show the repository name and meaningful commit history without opening settings, secrets, or personal messages. Then open the live site.

“This is our private GitHub repository. It contains incremental project history. The instructor will need access from the repository owner to open it. Our deployed demonstration runs on Vercel at `https://library-booking-borrowing-system.vercel.app`. We will now demonstrate the live application.”

## Live application demonstration

### Student workflow — Speaker 1

**Screen sequence:** Login → Student dashboard → Catalog → Search/filter → Book details → Reserve an available synthetic demo copy → My Reservations → Active Borrowings/History → AI Assistant.

“I am using a synthetic student account. I will search the demonstration catalog, open a title, and submit a reservation for an available copy. I can see my reservation status and my own borrowing information. The catalog and account are demonstration data, not actual student or library records.”

“The assistant can explain how to use the current system, such as where to submit a reservation or check borrowing history. These are system instructions, not library rules. Questions about a borrowing duration or other official rule are referred to staff because no approved policy is loaded.”

### Librarian workflow — Speaker 2

**Screen sequence:** Logout → synthetic Librarian login → Pending Reservations → review and approve the student request → Borrowing Transactions → record pickup/loan with a clearly provisional staff-entered due date → Return Transactions → record return → verify status/copy availability.

“I am using a synthetic librarian account. I can review the request and approve it. At pickup, I record the loan and a demonstration due date; this does not represent an approved library duration. I record the return and verify that the transaction history remains available and the copy status updates.”

### Administrator workflow — Speaker 3

**Screen sequence:** Logout → synthetic Administrator login → dashboard counts → Users and Roles → Policies → Reports → filter a report.

“I am using a synthetic administrator account. The dashboard counts come from database records. Administrators can manage permitted user and policy information and view basic reports. The policy screen distinguishes provisional content from official library approval. We have not added an official policy.”

## Testing, AI development, limitations, and conclusion — Speaker 3

“The user reported personally testing all three roles and the core catalog, reservation, borrowing, return, administrator, and policy workflows on November 29, 2026. The user also reported six chatbot retests: reservation, cancellation, and return got Gemini-generated system-use guidance; due-date navigation used the verified FAQ; borrowing duration received the official-policy fallback; and an unrelated question was refused. These outcomes are user-reported, not an independently observed UAT study. The user reported that a manual mobile-responsiveness test failed; the device and exact issue still need to be documented. Automated database/security, browser, build, and deployment evidence is listed separately in `docs/TEST_CASES.md`.”

“Our AI development log records actual prompts, their purposes, the tool, response evaluation, and changes made across project phases. We reviewed and tested generated work rather than treating it as verified automatically.”

“Limitations include email confirmation and password-recovery delivery to outside addresses because custom SMTP is not configured, no official library policy data, and no formal pilot, UAT study, baseline, or satisfaction result. The four-week pilot remains in the original proposal while instructor approval for a proposed replacement is pending.”

“Thank you for watching our demonstration of the Library Book Reservation and Borrowing Management System.”

## Recording safety

- Use only synthetic accounts and visible `SYNTHETIC DEMO` catalog items.
- Do not show passwords, `.env.local`, API keys, database credentials, personal email, real student data, or private account settings.
- Do not use an AI-generated policy answer as an official rule. Show the production fallback honestly.
- Before recording, verify the live site and account availability. If a workflow fails, explain it; do not edit the recording to imply a test passed when it did not.
