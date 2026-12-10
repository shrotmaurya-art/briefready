# Dev A — Security Checklist

Owner: **Dev A** (Platform, Access and Security)
Source: `docs/MASTER_PLAN.md` sections 3.10 and 10.5.

## J-01 repository controls

- [x] `.env*` ignored and `!.env.example` re-included.
- [x] `.env.example` lists names with placeholder values only; no secrets.
- [x] `.env.local` is git-ignored (never committed).
- [x] CI workflow (`.github/workflows/ci.yml`) runs lint, typecheck and tests.
- [x] `CODEOWNERS` and PR template added (placeholders for B/C handles).
- [ ] Branch protection enabled on `main` and `develop` (after first green CI run).
- [ ] Dev B and Dev C GitHub handles added to `CODEOWNERS`.

## Application security controls

- [ ] Default-deny Row Level Security enabled on every table.
- [ ] Every Route Handler and Server Action calls the shared guards.
- [ ] Capability checks (`can()`) cover the full permission matrix.
- [ ] Service-role client exists in one allow-listed location only.
- [ ] No service-role key or AI key in the browser bundle.
- [ ] Supabase Storage buckets private; download uses short-lived signed URLs.
- [ ] Upload validates file type and size before and after upload.
- [ ] Rate limits on analyses, invitations and uploads.
- [ ] Activity logs append-only; approved brief versions immutable (triggers).
- [ ] Original requests, responses and approved versions cannot be overwritten.
- [ ] Invitation tokens hashed, single-use, expiring; negative cases tested.
- [ ] Email verification required before workspace/project access.
- [ ] Sessions use secure, HTTP-only cookies; logout ends the session.
- [ ] Cross-workspace and cross-project reads blocked (RLS suite proves it).
- [ ] Clients cannot read requirements/analysis tables or internal notes.
- [ ] Error messages do not leak secrets or internal detail.

## Pre-release verification (CP6)

- [ ] Production build has `MOCK_MODE` unset.
- [ ] Query proves RLS enabled on every table.
- [ ] No seed users or seed data in production.
- [ ] All environment variables present; keys absent from browser bundle.
- [ ] Backups configured; one restore test performed and logged.
- [ ] Security sign-off recorded in `docs/reports`.

## Sign-off

| Checkpoint | Reviewer | Date | Result |
| --- | --- | --- | --- |
| CP0 | — | — | Pending |
| CP3 | — | — | Pending |
| CP5 | — | — | Pending |
| CP6 | — | — | Pending |
