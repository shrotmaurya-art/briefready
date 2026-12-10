# Dev A — Troubleshooting

Owner: **Dev A** (Platform, Access and Security)
Recurring problems and fixes. Add a new entry whenever a problem costs real time.

## Setup

### `npm ci` fails on Windows
- Confirm Node is installed and close to the CI version (Node 22 LTS).
- Delete `node_modules` and `package-lock.json` only if the lockfile is known
  stale; otherwise keep the lockfile and reinstall.
- Use PowerShell with the repository root as the working directory.

### `next dev` rewrites `AGENTS.md`
- The `<!-- BEGIN:nextjs-agent-rules -->` and `<!-- BEGIN:nextjs-agent-upgrade -->`
  blocks are managed by the Next.js CLI. Do not delete them; commit them together
  with your work so the tree stays clean.
- This Next.js version differs from older conventions. Read `node_modules/next/dist/docs/`
  before writing code.

### Missing environment variables
- Copy `.env.example` to `.env.local` and fill values locally.
- Never commit `.env.local`. CI uses repository secrets, not this file.

## Git and CI

### `git push origin develop` is rejected
- Expected once branch protection is enabled. Push a feature branch and open a
  Pull Request into `develop` instead.

### CI check `checks` is red
- Reproduce locally: `npm run lint`, `npm run typecheck`, `npm test`.
- The CI job is named `checks`; branch protection requires that exact name.

### GitHub Actions does not run (billing restriction)
- This account cannot use GitHub Actions without enabling billing. We are **not**
  enabling billing or upgrading any plan.
- Gate Pull Requests with local checks instead: `npm run lint`, `npm run typecheck`,
  `npm test`. The workflow in `.github/workflows/ci.yml` stays for later.
- Free alternatives (no paid plan), in order of preference:
  1. Local gate: run the three commands above, optionally via a `pre-push`
     hook (e.g. Husky) so a failing check cannot be pushed.
  2. `act` (`npx act`) to execute the existing workflow locally with Docker.
  3. A free hosted CI plan: CircleCI free tier, GitLab CI free tier on a mirror,
     or AppVeyor/Travis CI for open-source repositories.
- If the repository can become public, GitHub Actions standard runners are free
  for public repos, but do not depend on them while billing is restricted.

### Typecheck fails on a clean checkout with `Cannot find name 'LayoutProps'`
- This Next.js version generates `LayoutProps`, `PageProps` and route types on
  `next dev`, `next build`, or `next typegen`. A clean checkout has no
  `.next/types`, so a bare `tsc --noEmit` fails even though it passes locally.
- Fix: run `next typegen` before the compiler, e.g. set the `typecheck` script to
  `next typegen && tsc --noEmit`. `next-env.d.ts` and `.next` are git-ignored.
- Verified locally on 2026-12-10: `next typegen && tsc --noEmit` exited 0.

### `npm test` exits with "No test files found"
- Expected before the first tests exist. The script uses `--passWithNoTests`.
- Add the Vitest config with the first real tests.

### Merge conflict in `package-lock.json`
- Do not resolve by hand. Take develop's lockfile, then reinstall:
  `git checkout origin/develop -- package-lock.json`, `npm install`, commit.

## Supabase and RLS

### Local Supabase will not start
- The Supabase CLI needs Docker running. If Docker is unavailable, use a personal
  Supabase dev project (PD-15).

### A query returns no rows unexpectedly
- This is often correct: default-deny RLS is working. Sign in as an allowed user
  or use the intended role in tests.
- Never "fix" a permission problem by disabling RLS; fix the policy or the guard.

### Direct update of an approved brief succeeds
- It must not. Check the immutability triggers (A-09) and the RLS policies.

## Secrets

### Accidentally staged `.env.local` or a key
- Unstage it (`git restore --staged .env.local`), verify with `git status`.
- Rotate any exposed key immediately and tell the team.
