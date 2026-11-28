# System workflow

These are proposed application states and checks, not official library policy. Pending rules in `DECISION_LOG.md` must be approved before their behavior is implemented.

1. An authorized student signs in, searches titles and availability, and submits a reservation request. The request belongs to that student. Confirm whether it targets a title or a physical copy.
2. A librarian reviews the request and approves or declines it under approved library rules. Approval must recheck availability in one protected database operation so two requests cannot claim the same copy.
3. At pickup, a librarian records the actual copy, borrower, loan date and due date. Only a permitted copy can acquire an active loan. The reservation and copy states update consistently.
4. On return, the librarian records the return and makes the copy available according to approved rules. The borrowing record remains in history. Overdue views compare approved due dates with open loans; penalty decisions remain with the library.
5. Students can see only their own reservations and loans. Librarians see transaction data needed for their duties. Administrators manage roles, approved policies and view reports. Every protected operation checks authentication, role and record ownership at the database or server boundary.
6. The chatbot receives only a question and relevant librarian-approved information through a server-side call. It refers unsupported questions to a librarian and never performs transactions.

Possible reservation labels for design discussion: requested, approved, declined, cancelled, fulfilled, expired. Possible copy labels: available, reserved, on loan, unavailable. Their exact meaning and transitions require library confirmation; no implementation should infer policy from these labels.

Failure handling: show clear errors; do not partially update a loan and copy; recheck concurrent requests; preserve audit-relevant history. The library's manual contingency process and reconciliation procedure remain pending approval.
