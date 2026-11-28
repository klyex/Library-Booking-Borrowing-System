# System workflow

These database-backed states and checks implement a prototype workflow, not official library policy. Pending rules in `DECISION_LOG.md` must be approved before operational use.

1. An authenticated student searches active titles and copy availability. The prototype reservation function targets one physical copy. It locks the copy, records a request for that student, and marks the copy reserved so another request cannot claim it while pending.
2. A librarian or administrator approves or declines the request through a protected function. Declining releases the copy; approval keeps it reserved. A student can provisionally cancel their own requested or approved reservation. These are prototype assumptions, not confirmed library rules.
3. At pickup, a librarian or administrator records the student and copy through a protected loan function. A reserved copy requires an approved reservation for that student. A walk-in loan can use an available copy. The due date is provided by staff; no duration or loan limit is hard-coded. The copy and reservation update atomically.
4. On return, a librarian or administrator records the return through a protected function. The copy becomes available, while the borrowing and return record remains in history. Overdue views compare due dates with open loans; penalty decisions remain with the library.
5. Students can see only their own reservations and loans. Librarians see transaction data needed for their duties. Administrators manage roles, approved policies and view reports. Every protected operation checks authentication, role and record ownership at the database or server boundary.
6. Approved policy records are visible to students; drafts and retired records are staff-only. Editing approved content returns it to draft until a librarian or administrator approves it again. The chatbot receives only approved content in a later phase, refers unsupported questions to a librarian, and never performs transactions.

Possible reservation labels for design discussion: requested, approved, declined, cancelled, fulfilled, expired. Possible copy labels: available, reserved, on loan, unavailable. Their exact meaning and transitions require library confirmation; no implementation should infer policy from these labels.

Failure handling: show clear errors; do not partially update a loan and copy; recheck concurrent requests; preserve audit-relevant history. The library's manual contingency process and reconciliation procedure remain pending approval.
