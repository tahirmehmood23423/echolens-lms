# NSCT Paid Tier Build Notes

## How to add a new course pack

1. Place the markdown file in `docs/nsct/bank/` with the naming convention `NSCT_Course_<CODE>_Full.md` (for example `NSCT_Course_OS_Full.md`).
2. The file must contain a `### Full Notes` section followed by a `### Question Bank` section.
3. Bank questions must use the `#### B-<CODE>-<NUMBER>` heading format with exactly 80 questions per course.
4. Run the seed script: `node nsct/seed.js`
5. The seed script auto-discovers files in `docs/nsct/bank/` and upserts them. It will show a per-course summary of inserted, updated, unchanged and retired questions.

## How to reseed

Run `node nsct/seed.js` from the project root. The script is idempotent:

- Questions are matched by their code (for example `B-OS-01`).
- Content changes are detected via SHA-256 hash. Only changed questions get a version bump.
- Questions present in the database but absent from the source file are marked `retired` (never deleted).
- Topics use the same hash and version logic.

## How to run NSCT migrations

```
node migrations/run.js --nsct
```

This runs only the NSCT-specific migrations (0011, 0012, 0013) and skips the main LMS migrations that require Prisma.

## How to give someone admin access

1. The user must have an account in the main LMS (created via sign-up or the admin panel).
2. In the main LMS admin panel, set their role to `admin`.
3. They can then access the NSCT admin portal at `/nsct/admin`.

## How to grant a paid entitlement

Option A: Use the admin portal at `/nsct/admin#users`, find the user, click Grant, pick the product and course.

Option B: Insert directly into the database:

```sql
INSERT INTO nsct_entitlements (user_id, product_slug, course_code, granted_by, notes)
VALUES (123, 'complete_pack', NULL, 1, 'Manual grant');
```

Product slugs: `mock_pass`, `single_course`, `complete_pack`, `pro`, `university_licence`.
For `single_course`, set `course_code` to the course code (for example `OS`). For all other products, leave `course_code` as NULL.

## How to import university students

1. Go to `/nsct/admin#university`.
2. Create a university batch with the institution details.
3. Use the import endpoint or the admin portal to bulk-grant entitlements.

## Products and access levels

| Product | Bank Questions | Paid Notes | Mock Tests | Price (PKR) |
|---------|---------------|------------|------------|-------------|
| Free | No | No | No | 0 |
| Mock Pass | No | No | Yes | 999 |
| Single Course | One course | One course | No | 399 |
| Complete Pack | All courses | All courses | No | 2,499 |
| Pro | All courses | All courses | Yes | 3,999 |
| University Licence | All courses | All courses | Yes | Custom |

## Security notes

- Answer keys and explanations are never sent to the browser before the student submits their answer.
- Bank questions and paid notes require a server-side access check (see `nsct/access.js`).
- All admin routes check `role = admin` on the server.
- All admin actions are written to the `nsct_audit_log` table.
- Error reports are rate-limited to 10 per hour per user.
