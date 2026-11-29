# Manual Testing Guide

Use this guide to test the deployed demonstration yourself. Record only what you personally observe. Do not enter real student data, share a password in chat, or treat the demonstration policies as official library rules.

## Deployed site and demonstration accounts

- Deployed site: <https://library-booking-borrowing-system.vercel.app/>
- Student: `phase5.student@example.test`
- Librarian: `phase5.librarian@example.test`
- Administrator: `phase5.admin@example.test`
- Retrieve the existing passwords locally from the workspace root `.env.local`, using `PHASE5_STUDENT_PASSWORD`, `PHASE5_LIBRARIAN_PASSWORD`, and `PHASE5_ADMIN_PASSWORD`. Open the file locally in VS Code or another trusted editor. Do not paste passwords into chat, screenshots, recordings, or GitHub. `.env.local` is ignored by Git.

The latest read-only Supabase Auth check showed these three accounts as email-confirmed and not banned; the project history also records successful hosted role checks. No new account was needed. Do not use the additional synthetic managed-librarian accounts for this walkthrough. This check does not guarantee a future sign-in will succeed; record any error you see.

Earlier deployment preparation recorded three catalog titles/copies labeled `SYNTHETIC DEMO`. Their current titles, copy IDs, and availability were not independently re-read for this guide. Confirm live availability in **Book catalog** before reserving; the available count can change. Use a copy marked available for the main workflow. Do not use a record that lacks the synthetic label.

## Known demonstration limitations and safe-use notes

- Supabase's default email delivery did not accept the reserved `.example.test` signup/recovery addresses in prior checks. SMTP was intentionally not configured. Use the existing confirmed synthetic accounts; do not expect a verification or recovery email to arrive. Do not disable confirmation.
- The chatbot only answers from approved, active policy information. If none is available, the expected safe response is that it cannot confirm an answer and the user should ask a librarian. Provisional demonstration text is not an official library policy.
- The librarian chooses each return deadline in the borrowing form. No official borrowing period or reservation expiration rule is configured. Use only a date authorized by your instructor/library contact; if none is approved, do not complete the loan test.
- Create no ordinary/student accounts for this walkthrough. Any optional librarian account or policy draft test creates persistent demonstration data; run it only if you accept that persistence. Never mark a policy official without documented library approval.
- Do not delete or archive an existing book/copy, or suspend/change an existing account. For inventory input validation, use only a new synthetic record if you have approval to leave it in the demonstration database. Historical records are intentionally retained.

## Recommended sequence

Run steps 1–6 as Student, 7–11 as Librarian, 12 and 14 as Student, 13 and 15 as Librarian, 16–20 as Administrator, 21 as Student, then 22–24. Keep the first approved reservation for the borrow/return sequence. Test rejection with a *separate* request and a different available synthetic copy; if no second copy is available, mark rejection as deferred. Do not reject the request needed for borrowing. Do not change accounts or policies while another test depends on them.

For each step, record a result and a short note. “Fail if” describes an observable failure; a redirect or safe denial is a pass where specified.

## Test steps

### 1. Public landing page

- **Account/role:** Signed out.
- **Open:** `https://library-booking-borrowing-system.vercel.app/`
- **Click / sample:** Inspect the page. Click **Sign in** only if you are ready to start Step 2; otherwise continue after noting the public links.
- **Expected:** The page identifies the Library Desk reservation and borrowing system and offers sign-in and student account creation links.
- **Fail if:** The page does not load, the system identity is missing, or a visible link is broken.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 2. Student login and dashboard

- **Account/role:** Student; use the existing account above.
- **Open:** Landing page → **Sign in** (`/login`).
- **Click / sample:** Enter the Student email and its local `.env.local` password in **Email** and **Password**; click **Sign in**.
- **Expected:** Student dashboard opens at `/student`; it identifies the Student workspace and shows Student navigation.
- **Fail if:** Valid existing credentials are rejected, an error is unclear, or a Student sees Librarian/Administrator controls.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 3. Browse the book catalog

- **Account/role:** Student.
- **Open:** Student dashboard → **Book catalog** (`/student/catalog`).
- **Click / sample:** Review titles with the `SYNTHETIC DEMO` label and their copy availability. Do not reserve yet.
- **Expected:** Catalog records and available physical-copy counts load from the system; unavailable items are identifiable.
- **Fail if:** Catalog errors, counts are missing/implausible, or a record is presented as a real library item without the synthetic label.
- **Result:** [ ] Pass  [ ] Fail    **Live synthetic title/copy/count:** ____________________

### 4. Search and filter the catalog

- **Account/role:** Student.
- **Open:** **Book catalog**.
- **Click / sample:** Enter a visible title/author fragment in **Title or author**; choose a value in **Category** and **Availability**; click **Search**. Try **All categories**, **All books**, **Available copies**, and **No available copies** as appropriate. Clear filters afterward.
- **Expected:** Search/filter results match the selected criteria and can be cleared to restore the catalog.
- **Fail if:** Results ignore the query/filter, controls cannot be used, or the page gets stuck in an empty/error state.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 5. Request a reservation

- **Account/role:** Student.
- **Open:** **Book catalog**.
- **Click / sample:** On a currently available `SYNTHETIC DEMO` title, click **Request an available copy**. Use one request only; a confirmation prompt is not part of the current form.
- **Expected:** A clear confirmation is shown; the system assigns one available physical copy and queues the request for staff review.
- **Fail if:** An unavailable copy is accepted, a duplicate request is created, or another student's details appear.
- **Result:** [ ] Pass  [ ] Fail    **Book title:** ____________________

### 6. Check Student reservation status

- **Account/role:** Student.
- **Open:** Student navigation → **My reservations** (`/student/reservations`).
- **Click / sample:** Find the request from Step 5 and inspect its date, copy, and status. Do not cancel the request used for borrowing.
- **Expected:** The request belongs to the signed-in Student and begins in the requested/pending state until staff acts.
- **Fail if:** The request is absent, status is inconsistent, or another user's request is visible.
- **Result:** [ ] Pass  [ ] Fail    **Displayed status:** ____________________

### 7. Librarian login and dashboard

- **Account/role:** Librarian.
- **Open:** Account menu → **Sign out**; then `/login`.
- **Click / sample:** Sign in with the existing Librarian email/password from `.env.local`.
- **Expected:** Librarian dashboard opens at `/librarian` with Librarian navigation.
- **Fail if:** The account is rejected, a Student dashboard appears, or Administrator-only controls are visible.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 8. Inspect book and physical-copy management

- **Account/role:** Librarian.
- **Open:** **Book inventory** (`/librarian/inventory`), then **Physical book copies** (`/librarian/physical-copies`).
- **Click / sample:** Locate the Step 5 synthetic title and its unique copy identifier. To test creation, use **Title** `SYNTHETIC DEMO - Manual QA YYYYMMDD`, **Author** `Synthetic QA`, **Category** `Demonstration`, then click **Add book**. Under **Physical book copies**, select that title in **Book**, enter `QA-YYYYMMDD-01` in **Accession / copy identifier**, and click **Add copy**. Use the current date in place of `YYYYMMDD`. Creation leaves persistent data; only do it if you accept that. Test invalid/duplicate values without saving them. Do not delete/rename/archive existing demo data.
- **Expected:** The book and copy details are readable; duplicate copy IDs and invalid required fields are rejected. Existing referenced records remain protected from deletion.
- **Fail if:** A duplicate ID is accepted, required invalid data is saved, or history-linked records can be permanently deleted.
- **Result:** [ ] Pass  [ ] Fail    **Notes / persistent test data created:** ____________________

### 9. Approve and reject reservations

- **Account/role:** Librarian.
- **Open:** **Reservation requests** (`/librarian/pending-reservations`).
- **Click / sample:** Search/filter for the Step 5 request; click **Approve** and confirm. For rejection, use a separate request on another available synthetic copy and click **Decline** with confirmation. Do not reject the request needed for Step 10.
- **Expected:** The main request becomes approved and appears pickup-ready. A separately declined request becomes declined and releases its copy. Invalid transitions are refused.
- **Fail if:** Student can approve/decline, the wrong request changes, or a declined copy remains reserved.
- **Result:** [ ] Pass  [ ] Fail  [ ] Rejection deferred (no second request/copy)    **Notes:** ____________________

### 10. Record pickup and borrowing

- **Account/role:** Librarian.
- **Open:** **Borrowing transactions** (`/librarian/borrowing-transactions`).
- **Click / sample:** Under **Approved reservations awaiting pickup**, locate the Step 5 request. Enter an authorized return deadline in **Return deadline (local time on this device)**; click **Record borrowing**.
- **Expected:** A borrowing record is created for the matching Student, reservation, and copy; reservation/copy status changes together.
- **Fail if:** An unapproved reservation can be borrowed, a second loan is created for the same copy, or a mismatched Student/copy is shown.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 11. Verify due-date assignment

- **Account/role:** Librarian.
- **Open:** **Borrowing transactions** → **Borrowing records**.
- **Click / sample:** Find the loan created in Step 10. Compare its **Borrowed** and **Due** values with the deadline entered in Step 10, allowing for local-time display.
- **Expected:** The chosen deadline is displayed accurately; the system does not silently apply an invented loan duration.
- **Fail if:** The deadline differs unexpectedly or an unapproved policy is shown as controlling it.
- **Result:** [ ] Pass  [ ] Fail    **Entered/displayed due date:** ____________________

### 12. Student active borrowing

- **Account/role:** Student.
- **Open:** Sign out, then sign in as Student → **Active borrowings** (`/student/active-borrowings`).
- **Click / sample:** Find the Step 10 synthetic book; review its borrowed date and due date.
- **Expected:** The active loan appears only to its Student owner, with correct dates and overdue status if the deadline has passed.
- **Fail if:** The loan is missing, another Student's record is visible, or due/overdue status is inaccurate.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 13. Record the book return

- **Account/role:** Librarian.
- **Open:** Sign out, sign in as Librarian → **Return transactions** (`/librarian/return-transactions`).
- **Click / sample:** Locate the Step 10 loan and click **Record return**; confirm the prompt.
- **Expected:** The system records one return date, preserves the loan history, and reports the copy available again.
- **Fail if:** A second return can be recorded, the history disappears, or the copy remains unavailable without another reservation.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 14. Check borrowing history

- **Account/role:** Student.
- **Open:** Sign out, sign in as Student → **Borrowing history** (`/student/borrowing-history`).
- **Click / sample:** Find the returned Step 10 book.
- **Expected:** The completed transaction and actual return date are visible to the owning Student.
- **Fail if:** The record is missing, another user's history is shown, or the return date is absent/incorrect.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 15. Verify availability restoration

- **Account/role:** Student.
- **Open:** **Book catalog** (`/student/catalog`).
- **Click / sample:** Search the Step 10 book and compare its available-copy count/status with Step 3 and the completed return.
- **Expected:** The returned copy is available again unless another valid reservation currently holds it.
- **Fail if:** The returned copy remains unavailable without an explanation, or counts exceed actual copies.
- **Result:** [ ] Pass  [ ] Fail    **Before / after count:** ____________________

### 16. Administrator login and dashboard

- **Account/role:** Administrator.
- **Open:** Sign out, then `/login`.
- **Click / sample:** Sign in with the existing Administrator email/password from `.env.local`.
- **Expected:** Administrator dashboard opens at `/administrator` with administrator navigation and live summary cards.
- **Fail if:** The account is rejected, or the dashboard shows fabricated counts or controls fail to load.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 17. User and role management

- **Account/role:** Administrator.
- **Open:** **User and role management** (`/administrator/users`).
- **Click / sample:** Search `phase5.student@example.test` or its display name; test **Role** and **Status** filters and click **Filter**. Do not change any existing role or status.
- **Expected:** The synthetic account appears with its current role/status; search and filters narrow results. Your own Administrator role/status controls are locked.
- **Fail if:** A non-admin can access the page, self-demotion/suspension is enabled, or other data changes without action.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 18. Staff account creation and password replacement

- **Account/role:** Administrator, then a newly created synthetic Librarian (optional test only; creates a persistent Auth account).
- **Open:** `/administrator/users` → **Create librarian account**.
- **Click / sample:** Only if you accept creating persistent synthetic data, enter **Display name** `Synthetic QA Librarian` and a unique reserved **Account email** such as `qa.librarian.YYYYMMDD@example.test`; click **Create librarian account**. Share the one-time temporary password only through a private channel, never chat/screenshots. Sign in as that account, replace the temporary password on the required **Change password** page, then verify the new password by signing in again.
- **Expected:** Only an Administrator can create the Librarian; temporary credentials are shown once, and password replacement is required before normal use.
- **Fail if:** Student/Librarian can create staff, the temp password is logged/exposed, or protected pages open before required replacement.
- **Result:** [ ] Pass  [ ] Fail  [ ] Skipped (no extra account)    **Notes:** ____________________

### 19. Library policy management

- **Account/role:** Administrator.
- **Open:** **Library policies** (`/administrator/policies`).
- **Click / sample:** Inspect existing versions and their **status** and **classification**. Do not click **Mark official after library approval**. Do not create policy content unless you accept persistent data. If a draft-form check is necessary, use title `DEMO ONLY - QA note` and content `Synthetic demonstration text. Not a library policy.` then click **Create draft**; leave it a draft.
- **Expected:** Provisional/official classification is clear; official status requires actual library approval. Existing history remains visible.
- **Fail if:** A draft is presented as official, or the system permits an unapproved text to be classified official without confirmation.
- **Result:** [ ] Pass  [ ] Fail  [ ] Draft creation skipped    **Notes:** ____________________

### 20. Administrator reports

- **Account/role:** Administrator.
- **Open:** **System reports** (`/administrator/reports`).
- **Click / sample:** Try **Book or copy search** with the Step 10 synthetic title; set **Status** to Returned; choose **Borrowed from** and **Borrowed through** dates covering the test transaction; click **Apply filters**. Also test a start date after the end date.
- **Expected:** Matching records reflect actual database rows and filters. Invalid date order shows `Start date must be on or before end date.` The report omits unnecessary personal details.
- **Fail if:** Counts/rows appear fabricated, filters are ignored, or invalid date order is accepted without feedback.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 21. Generative AI assistant and safe fallback

- **Account/role:** Student.
- **Open:** Sign out, sign in as Student → **Library AI assistant** (`/student/library-assistant`).
- **Click / sample:** In **Your question**, ask `How do I search for a book by author?` and select **Ask assistant**. Then ask `What is the official borrowing period?` Do not include a name, email, student ID, password, or borrowing record.
- **Expected:** The search answer is labeled as AI-generated system-use guidance or as a verified system-use FAQ, and is clearly marked not a library policy. The borrowing-period question says no matching officially approved rule is available and directs you to staff. It refuses unrelated or private-record requests. Provider/quota failures use the verified FAQ for supported system-use questions.
- **Fail if:** It invents an official rule, exposes private data, performs an action, or treats demonstration text as official.
- **Result:** [ ] Pass  [ ] Fail    **Grounding/fallback observed:** ____________________

### 22. Unauthorized access restrictions

- **Account/role:** Student, then Librarian if available; do not use an Administrator session for this check.
- **Open:** While signed in as Student, type `/administrator/users` and `/librarian/inventory` directly in the address bar. Then sign in as Librarian and type `/administrator/users`.
- **Click / sample:** Observe redirect or denial only; do not attempt to alter requests or access another user's records.
- **Expected:** Each role is redirected to its own permitted area or receives a clear denial; protected page content is not shown.
- **Fail if:** Unauthorized dashboard data or controls briefly/fully appear or a restricted action succeeds.
- **Result:** [ ] Pass  [ ] Fail    **Observed behavior:** ____________________

### 23. Logout

- **Account/role:** Any role; finish with Student.
- **Open:** Any signed-in dashboard.
- **Click / sample:** Click **Sign out** in the header or open the account menu and click **Sign out**. Then use browser Back and revisit a protected URL.
- **Expected:** You return to a signed-out state; protected content requires signing in again.
- **Fail if:** The protected page remains usable after logout or a stale session is silently restored.
- **Result:** [ ] Pass  [ ] Fail    **Notes:** ____________________

### 24. Mobile responsiveness

- **Account/role:** Check Student, Librarian, and Administrator screens after their desktop checks; no data edits required.
- **Open:** Use a narrow browser window around 390 px wide or your phone. Check dashboard, catalog, reservation, borrowing, admin tables, and chatbot pages as permitted by each role.
- **Click / sample:** Use the **Menu** control to open role navigation. Tab through controls; check labels, visible focus, readable text, and horizontal overflow.
- **Expected:** Navigation and forms remain usable; tables may scroll horizontally where designed; no essential action is hidden or clipped.
- **Fail if:** Content overlaps, controls cannot be reached/tapped, text is unreadable, or keyboard focus cannot be seen.
- **Result:** [ ] Pass  [ ] Fail    **Device/width:** ____________________

## Personal result summary

| Item | Record |
|---|---|
| Tester/date | ______________________________ |
| Deployment URL checked | ______________________________ |
| Steps passed / attempted | ______________________________ |
| Steps failed or skipped | ______________________________ |
| Defect details and screenshot reference (redact credentials/personal data) | ______________________________ |

Do not treat this manual demonstration as User Acceptance Testing by a recruited user group, a four-week pilot, or official library approval. Keep human-user evaluation results separate from automated and browser test evidence.
