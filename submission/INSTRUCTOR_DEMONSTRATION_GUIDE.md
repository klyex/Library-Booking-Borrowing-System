# Instructor Demonstration Guide

The live system is a demonstration prototype with synthetic accounts and catalog records. It contains no real student data and no official library-policy text. Follow the steps in order to show the full reservation-to-report workflow.

## Before the session

1. Confirm the live URL works: [Library system](https://library-booking-borrowing-system.vercel.app).
2. On the team device, check the existing synthetic Student, Librarian, and Administrator accounts from the ignored local `.env.local` file. Never copy passwords into this guide, README, GitHub issue, presentation, chat, or recording.
3. Share the demonstration credentials privately with the instructor using a team-approved secure method (or enter them together during the supervised demonstration). Share passwords separately from the public repository/live URL. Do not use real student accounts.
4. Confirm at least one clearly labeled `SYNTHETIC DEMO` title/copy is available. Do not make real catalog or policy records.
5. Keep a team member ready to sign out before switching roles. Do not record password entry or browser password-manager prompts.

## Full role workflow

1. **Student:** Sign in with the synthetic student account. Open **Book Catalog**, search or filter for a visible demo title, open its details, and request an available copy. Open **My Reservations** and confirm the status.
2. **Librarian:** Sign out. Sign in with the synthetic librarian account. Open **Pending Reservations**, find the request, inspect the book/copy and student display information, and approve it.
3. **Librarian pickup:** Open **Borrowing Transactions**, locate the approved reservation, and record the loan. Use a demonstration due date entered by staff; do not describe it as an official library duration.
4. **Student check:** Sign out and sign in as the synthetic student. Open **Active Borrowings**, then **Due Dates** and **Borrowing History** to show the student's own record.
5. **Librarian return:** Sign out and return to the librarian account. Open **Return Transactions**, find the active loan, record the return, and check the resulting status and copy availability.
6. **Administrator report:** Sign out and sign in as the synthetic administrator. Open the dashboard to show current database counts, then open **Reports** and apply an available status/date filter. Counts reflect synthetic demo rows, not actual library activity.
7. **AI assistant:** Return to the student account and open **Library AI Assistant**. Ask how to reserve a book or cancel a request to demonstrate system-use guidance. The deployed assistant may answer with Gemini or the verified FAQ fallback. Ask where to find a due date to demonstrate the FAQ route if desired. Ask about borrowing duration to show the official-policy fallback; no duration should be invented. An unrelated question should be refused. System-use guidance is not an official library policy, and no approved policy text is loaded.

The user reported on 2026-11-29 that reservation, cancellation, and return retests returned Gemini-generated guidance; due-date navigation used the FAQ; borrowing duration received the official-policy fallback; and an unrelated question was refused. These are user-reported results. Recheck the live behavior during the presentation and do not claim an answer source that the interface does not show.

If any step fails, state what happened and stop that path. Do not create real transactions or alter security controls during the demonstration to make the workflow appear successful.

## Private GitHub access for the instructor

The repository is private. The repository owner must:

1. Ask the instructor for the exact GitHub username or email address they use for GitHub.
2. Verify the identifier through the course/instructor channel before inviting anyone.
3. Open `https://github.com/klyex/Library-Booking-Borrowing-System` → **Settings** → **Collaborators** (or the repository's access-management page) → **Add people**.
4. Search the confirmed account, review the displayed identity, and grant only the access level needed for course review.
5. Tell the instructor the invitation was sent and ask them to accept it. Do not change repository visibility.

No invitation was sent as part of this preparation. Do not invite an unverified account; if the instructor cannot provide a GitHub identity, ask how they want to review the private repository.

## After the demonstration

The team should rotate or retire synthetic credentials according to its account-management plan after instructor review. This guide does not contain passwords. No credential or account change is made by reading it.
