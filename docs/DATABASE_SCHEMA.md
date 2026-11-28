# Proposed database schema

Design draft only. No database exists. The six tables come from the submitted proposal; columns and links below are proposed for review. Supabase Auth owns login identities separately.

| Table | Proposed fields and links | Purpose |
|---|---|---|
| `users` | `id` linked to Auth identity; role; profile fields limited to need | Student, librarian and administrator profile. Role assignment must be privileged. |
| `books` | `id`, title, author, category, catalog details | Searchable title record; one-to-many with copies. |
| `book_copies` | `id`, `book_id` FK, unique copy identifier, availability state | Each physical copy. |
| `reservations` | `id`, `student_id` FK, `book_id` FK or `copy_id` FK, status, timestamps | Student request. **Target choice pending library approval.** |
| `borrowings` | `id`, `student_id` FK, `copy_id` FK, optional reservation link, loan/due/return dates | Loan and preserved return history. |
| `library_policies` | `id`, approved content, version/status, approval metadata | Rules maintained by authorized staff and supplied to the chatbot. |

At minimum, foreign keys connect copies to books, reservations to students and their target, and borrowings to students and copies. The final design must specify required fields, indexes, allowed statuses, timestamps, and deletion/retention rules after library input.

Constraints to design early: unique physical copy identifier; valid dates and statuses; at most one active loan per copy; no conflicting approved reservation for a copy; no duplicate active request under the approved reservation rule; atomic approval, pickup and return transitions. Enforce these in database constraints or protected transactions, not only UI checks. Test concurrency.

Enable Row Level Security on application tables. Students read only their own reservations and borrowings and create only permitted requests. Librarians receive only the write/read access their workflow needs. Administrators manage roles and policies and view reports. Public catalog visibility and account onboarding require decisions. Do not expose service credentials to the browser or let a student edit their role. Historical loans and returns must not be hard deleted as routine UI actions.
