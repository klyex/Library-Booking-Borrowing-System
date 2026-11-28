---
name: library-business-logic
description: Implement or review reservation, approval, pickup, borrowing, return, due date, and overdue workflows for this library project.
---

# Library business logic

Read `docs/SYSTEM_WORKFLOW.md` and `docs/DECISION_LOG.md` first. Seek recorded library approval for eligibility, statuses, duration, expiry, allocation and overdue rules before implementing them. Treat copy-specific reservations as a proposed design. Never infer penalties or official policy from a sample flow.

Make approval, pickup and return operations atomic. Recheck availability at change time; reject conflicting reservations and duplicate active loans. Keep returned loans in history. Verify normal, invalid and concurrent paths with synthetic data and role checks; record actual outcomes.
