# Controlled hosted book-cover release plan

Checkpoint 3 was approved on 2026-12-07. The hosted migration and Storage setup are now applied to the confirmed development project; this document records the controlled evidence and remaining release gates.

## Preconditions and backup

1. Confirm the target from the existing environment values and dashboard: Supabase project `jhhgblywexojfjbnhjcu`, not another project. Do not print keys.
2. Confirm the current migration ledger and take a recoverable database backup or documented export available for this project. The Free plan has no provider automatic backup/PITR; a protected logical snapshot is used for this additive change and is not a full PostgreSQL/Auth/Storage backup.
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

## Checkpoint 3 evidence (2026-12-07)

- Target identity was verified in the authenticated Supabase dashboard: project `library-booking-development`, ref `jhhgblywexojfjbnhjcu`, production branch `main`, Free plan. The dashboard reported no provider backup. A pre-migration logical snapshot of the six application tables was written only to ignored `tmp/hosted-book-cover-release-20261207/pre-migration-snapshot.json` and ACL-protected for the local user; it contains no credentials. Existing counts were books 3, copies 3, reservations 7, borrowings 2, policies 39 and users 9.
- The reviewed additive migration was executed once in Supabase SQL Editor. The two nullable columns, checks, grants, private `book-covers` bucket, and staff/catalog read policy were verified. A follow-up managed-ledger query did not find `20261207000100` / `book_description_cover_storage`; the SQL Editor metadata insert was not retained. No reset, drop, or existing-row change occurred. Reconcile this metadata with the Supabase CLI before any future automated migration push.
- `scripts/test-book-cover-hosted.mjs` used only the existing synthetic accounts and one disposable synthetic book/copy. It passed hosted upload, signed student/staff reads, five-minute signed-token issuance, public-object denial, student upload/delete denial, malformed-description/path constraints, replacement cleanup, conditional concurrent replacement (one winner), cover removal, and exact cleanup/count restoration.
- Local `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run test:cover:validation`, `npm run test:db`, `npm run test:catalog:access`, `npm run test:auth`, `npm run test:reservations:access`, `npm run test:borrowings:access`, `npm run test:administrator:access`, `npm run test:assistant:core`, `npm run test:interface:accessibility`, `npm run test:public:contrast`, and `git diff --check` passed. `test:logout:browser` passed against `http://127.0.0.1:3000`. `npm audit --omit=dev --audit-level=high` was blocked by a transient npm registry TLS/network failure. Existing catalog/reservation/borrowing/administrator browser harnesses were not counted as passed in this run because their multi-role login reuse is flaky; the focused hosted test and prior phase evidence remain separate.
- PR #31 merged the reviewed feature branch into `dev`, and PR #32 promoted `dev` into `main` at `71d9326223c6b816123d230344c54ee4c6bdf5e5`. Vercel reported the production deployment Ready. Focused production role/session/page smoke checks passed with synthetic accounts; screenshots are retained only in ignored `tmp/book-description-cover-final-production/`.
- The migration-ledger row remains unreconciled and must be repaired with the Supabase CLI before any future automated migration push. The Free-plan project still has no provider backup/PITR; the local logical snapshot is not a full backup.
