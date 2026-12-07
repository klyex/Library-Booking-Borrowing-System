# Controlled hosted book-cover release plan

This plan is pending approval. It is not evidence that the hosted migration or Storage setup has been applied.

## Preconditions and backup

1. Confirm the target from the existing environment values and dashboard: Supabase project `jhhgblywexojfjbnhjcu`, not another project. Do not print keys.
2. Confirm the current migration ledger and take a recoverable database backup or documented export available for this project. The Free plan's backup/PITR options must be verified at action time; if no recoverable backup is available, stop.
3. Save the reviewed migration SQL, current schema snapshot, current `books` row/relationship counts, and Storage object listing (expected empty before this feature) in the release record. Do not copy personal data into logs.
4. Confirm `SUPABASE_SECRET_KEY` is present only in ignored server environment storage. Never put it in `NEXT_PUBLIC_*`, source, screenshots or test output.

## Controlled application sequence

1. Run the additive migration once through the approved Supabase migration path. Do not reset, drop columns, delete rows, or disable RLS.
2. Verify the new nullable columns, checks, explicit grants, private `book-covers` bucket, file-size/MIME restrictions and each Storage policy. Confirm existing book/copy/reservation/borrowing/return counts are unchanged.
3. Using only reserved synthetic accounts, upload one synthetic JPEG/PNG/WebP as authorized staff, verify a signed student read for an active book, verify staff read, and verify direct anonymous/cross-book/path access is denied.
4. Verify replacement uploads first, conditional database updates, old-object cleanup, remove-cover behavior, malformed/oversized rejection, and cleanup of the test object/book only. A failed cleanup must be recorded for operator follow-up; never hide it.
5. Run the existing database, Auth, catalog, reservation, borrowing, administrator, assistant, accessibility, lint, TypeScript and build suites. Run hosted browser checks sequentially because synthetic fixtures are shared.

## Recovery and rollback

- Prefer a forward fix or application fallback over destructive rollback. Do not drop the new columns or delete Storage objects that may be referenced.
- If verification fails before any data is written, stop and leave the additive schema in place while disabling the cover UI through the existing legacy-column fallback.
- If a policy is wrong, apply a reviewed corrective policy migration; do not weaken RLS or create authenticated mutation policies.
- If an upload leaves an orphan, record the object path, remove only that confirmed test orphan after checking no `books.cover_image_path` references it, and investigate the cleanup error.
- Restore from the confirmed backup only under a separately approved incident action. No reset or force push is part of this plan.

## Release criteria

- Recoverable backup/restore path confirmed.
- Migration, bucket and policies reviewed against the exact project.
- Hosted synthetic upload/read/replacement/removal and unauthorized-access checks pass.
- Existing records/history and row counts remain intact; no secrets appear in logs or bundles.
- Local and hosted regression suites, lint, TypeScript, production build and relevant browser/accessibility checks pass.
- Screenshots and a release record identify verified behavior versus deferred limitations.
- Explicit approval is obtained before any merge, deployment or production rollout.
