# Dev A — Progress Board

Owner: **Dev A** (Platform, Access and Security)
Last updated: **2026-12-10**
Source: `docs/MASTER_PLAN.md` sections 9.2–9.5.

Status values: `Todo` · `In progress` · `Blocked` · `In review` · `Done`.

> Draft notice: this board was created for J-01 from the master plan because the
> original Appendices were unavailable. Adjust IDs/status as work proceeds.

## Joint tasks (Phase 0)

| ID | Task | Slot | Depends on | Done when | Status |
| --- | --- | --- | --- | --- | --- |
| J-01 | Repository, branches, branch protection, CODEOWNERS, PR template, CI | D1-S1 | None | All three can clone, branch and open a checked PR | Done |
| J-02 | Freeze DB schema and access matrix | D1-S1 | None | Every table/column/enum/FK reviewed; owners confirm access rules | Todo |
| J-03 | Freeze API contract, envelope, error codes, module interfaces | D1-S1 | J-02 enums | Every endpoint has request and response schema | Todo |
| J-04 | Freeze AI JSON contract and one fixture per endpoint | D1-S1 | J-03 | Every fixture parses against its schema | Todo |
| J-05 | Scaffold app (Next.js, strict TS, Tailwind, shadcn, Vitest, folders, placeholders) | D1-S1 | J-01, J-03 | `npm run dev` shows a placeholder for every route; lint/typecheck/test pass | In progress (base scaffold only) |

## Dev A tasks (Phase 1)

| ID | Task | Slot | Depends on | Done when | Status |
| --- | --- | --- | --- | --- | --- |
| A-01 | Supabase projects; baseline migrations with RLS enabled; types; seed | D1-S2 | J-02 | Fresh reset succeeds; types compile; seeded users can sign in | Todo |
| A-02 | Server kernel: clients, `requireUser`, `requireProjectAccess`, `can()`, envelope, errors, logging, rate-limit signature | D1-S2 | J-03, J-05 | `can()` tested against the permission matrix; guards tested with seeded users | Todo |
| A-03 | Authentication: register, verify, login, logout, reset, profile, middleware, role-aware redirect | D1-S3 | A-01, A-02 | Register/verify/login/logout on staging; reset works | Todo |
| A-04 | RLS helper functions and default-deny policies for every table | D1-S3 → D2-S1 | A-01, J-02 | Cross-workspace and cross-project reads blocked | Todo |
| A-05 | Workspace onboarding and switcher (Individual or Team) | D2-S1 | A-03 | New user lands in a workspace; personal workspace has one member | Todo |
| A-06 | Projects: create with client details, assign members, dashboard, project shell, APIs | D2-S1 | A-05, J-05 | PM creates and assigns; assigned developer sees it; unassigned does not | Todo |
| A-07 | Team invitations and member management (single-use tokens, expiry, revoke, role change) | D2-S2 | A-05, A-08 | Expired/revoked/reused/wrong-email tokens rejected | Todo |
| A-08 | Email adapter, templates, client invitation and acceptance | D2-S2 | A-06, DEP-18 | Client accepts and sees only that project; token negative tests pass | Todo |
| A-09 | Integrity triggers (approved briefs, requests, responses, activity immutable) and rate limits | D2-S3 | A-04, B-07, C-05 | Direct SQL update of an approved brief fails; limit returns `RATE_LIMITED` | Todo |
| A-10 | RLS and permission test suite | D2-S3 → D3-S1 | A-04 | All pass, including zero cross-workspace and cross-project reads | Todo |
| A-11 | Project deletion (Owner) and minimal workspace settings | D3-S1 | A-06, C-11 cleanup | Deleted project unreachable; its files removed | Todo |
| A-12 | Security hardening: cookie flags, headers, secrets audit, service-role audit, validation, rate limit | D3-S2 | A-09 | Every item ticked in `docs/reports` | Todo |
| A-13 | Environment verification: migrations on staging and production; RLS proven; restore test | D3-S2, D3-S3 | CP4 | Evidence logged in `docs/reports` | Todo |

## Notes

- J-01 files are practical drafts, not copies of Appendices A–K. See `DECISIONS.md`.
- J-01 merged into `develop` as `a18bd59` (squash of PR #1) on 2026-12-10; local lint and typecheck pass.
- IP-0 clone confirmations from Dev B and Dev C are still pending. Branch protection stays deferred because GitHub Actions is unavailable under billing restrictions.
