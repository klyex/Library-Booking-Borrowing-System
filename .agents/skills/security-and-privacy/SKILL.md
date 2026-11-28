---
name: security-and-privacy
description: Review or implement access control, secret handling, and privacy safeguards for this library system.
---

# Security and privacy

Read `docs/DATABASE_SCHEMA.md` and the approved role rules. Enforce ownership and role permissions in Row Level Security and protected server operations, never only by hiding UI controls. Prevent student role escalation and cross-user record access. Keep secrets out of code, client bundles, logs and Git history.

Use synthetic data until library and instructor approve real-data use. Send no personal student records to the AI provider. Preserve borrowing/return history and follow approved retention rules. Verify direct unauthorized requests, each role/table operation, secret exposure, and data sent to AI; record actual findings without claiming legal compliance from code checks alone.
