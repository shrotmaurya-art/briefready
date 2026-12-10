<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# BriefReady — Contributor and AI Agent Guide

> **Draft notice (J-01).** This guide was written for task J-01 from the
> BriefReady master plan (`docs/MASTER_PLAN.md`) and the agreed team workflow.
> The original Appendices A–K were unavailable, so this is a practical draft,
> **not a verbatim copy** of them. If anything here conflicts with the Round 1
> Project Plan (PDF), the PDF wins.

## What BriefReady is

BriefReady is an AI-powered requirement clarification and client–developer
collaboration platform. A freelancer or small team pastes one vague client
request; BriefReady returns a reviewed, evidence-backed draft brief split into
**Confirmed**, **Unclear** and **Missing**, publishes plain-language questions,
lets the client answer in a portal, re-analyzes, versions the brief, and records
both-side approval before work begins.

Tagline: from one vague client request to a clear, agreed project scope.

## Source precedence

1. The BriefReady Round 1 Project Plan (PDF) requirements.
2. Proposed decisions (PD-xx) and contracts in `docs/MASTER_PLAN.md`.
3. This guide and the current task instructions.

Never silently change a PDF requirement. If unsure, ask which developer (A, B or
C) and which task ID the question concerns before guessing.

## Non-negotiable trust rules

- **No quote, no Confirmed.** Every Confirmed item must trace to the client's own
  words (request or answer) with a quote that verifies.
- **People decide.** The AI never approves, publishes or sends anything.
- **Never guess.** Unresolved decisions are shown as Unclear/Missing or
  "To be confirmed", never silently invented.
- **AI key stays server-side.** The browser never talks to the LLM and never
  holds the service-role key.

## Stack

Next.js (App Router) + React + TypeScript (strict), Tailwind CSS + shadcn/ui,
Supabase (Auth, Postgres with Row Level Security, Storage), Zod, Anthropic SDK
(server only), Vitest, Playwright, Vercel, npm.

## Team ownership (vertical slices)

| Owner | Slice | Primary folders |
| --- | --- | --- |
| **Dev A** | Platform, Access and Security | `src/modules/platform`, `src/server-core` (except `activity.ts`), `src/shared`, `src/components/ui`, auth and app shells, `src/app/api` (workspace/invitation/project), `supabase/`, `tests/rls/`, `.github/`, config files |
| **Dev B** | AI Intelligence and Requirements | `src/modules/analysis`, analysis/brief pages, analysis/requirements/brief API routes, AI samples and evaluation |
| **Dev C** | Collaboration, Delivery and Release | `src/modules/collab`, `src/server-core/activity.ts`, portal pages, questions/approvals/tasks/files/activity pages and routes, `tests/e2e/`, Playwright config, deployment docs |

Work inside the owner's area. To change another area, open a Pull Request or a
contract change; do not edit another owner's files without approval. Review
pairing: A reviewed by C, B by A, C by B. Contract and release Pull Requests
need all three.

## Repository layout (target)

```
src/
  app/                 routing layer only (thin pages that render module code)
  components/ui/       shadcn/ui primitives (shared, frozen)
  server-core/         Supabase clients, guards, envelope, errors, logging
  shared/              types, schemas, permissions, fixtures (frozen at CP0)
  modules/
    platform/          Dev A
    analysis/          Dev B
    collab/            Dev C
docs/
  MASTER_PLAN.md       shared source of truth
  contracts/           frozen at CP0, change via contract PR
  dev-a/ dev-b/ dev-c/ per-developer logs
supabase/              config, migrations, seed
tests/                 rls/ (A), e2e/ (C)
```

Modules may import another module only through its `index.ts`. Keep routing
files thin so three people can add pages without editing each other's files.

## Branching, commits and Pull Requests

- Branch from `develop`: `a/TASK-ID-slug`, `b/TASK-ID-slug`, `c/TASK-ID-slug`.
  Contract changes use `contract/<topic>`; hotfixes use `fix/<dev>-<id>-<slug>`.
- One task, one branch, one Pull Request. Never push directly to `main` or
  `develop`. Never force-push a shared branch.
- Commit format: `type(scope): short imperative summary [TASK-ID]` where `type`
  is one of `feat, fix, test, docs, chore, refactor, db, contract`.
- Add files by name (`git add path/to/file`), not `git add .`. Check
  `git status` and `git diff --stat` before committing.
- Open a draft Pull Request on the first push; mark it ready when the task's
  completion criteria are met. Squash merge into `develop` after one approval and
  green CI (`checks`). Rebase on `origin/develop` before opening the PR.
- Keep PRs small (about 400 changed lines). Use the PR template.

## Contracts and API

- Database schema, access matrix, API contract, AI JSON, permission matrix and
  shared types freeze at **CP0** and change only through a contract PR with all
  three approvals.
- Use Route Handlers as the cross-module contract; Server Actions only as thin
  wrappers that call the same service function.
- JSON uses snake_case (same as database columns) and the standard envelope.
- Validate every request body and every AI result with Zod.

## Security rules

- Default-deny Row Level Security on **every** table. Hiding a button is not
  security.
- Every Route Handler and Server Action calls the shared guards
  (`requireUser`, `requireProjectAccess`, capability checks) before work.
- The service-role client lives in one allow-listed place in `src/server-core`
  and is imported only by the documented services.
- Validate file type and size; use short-lived signed URLs; keep buckets private.
- Rate-limit analyses, invitations and uploads. Keep activity logs append-only
  and approved brief versions immutable.
- Never commit secrets. `.env.local` is git-ignored; `.env.example` lists names
  with placeholder values only. Add a new variable to `.env.example` in the same
  PR that introduces it.

## Logs — where to write what

Each developer keeps logs in their own folder (`docs/dev-a`, `docs/dev-b`,
`docs/dev-c`). Dev A's files:

| File | Use it for |
| --- | --- |
| `PROGRESS.md` | Task board and status (J-01..J-05, A-01..A-13). |
| `BUG_LOG.md` | Defects with severity `sev-1`..`sev-4`, owner and fix PR. |
| `DECISIONS.md` | Local decisions and items needing team sign-off. |
| `SESSION_LOG.md` | What happened each slot. |
| `INTEGRATION_LOG.md` | Checkpoints CP0–CP6 and integration points (IP-0). |
| `TEST_LOG.md` | Each test run: command, result, notes. |
| `ENV_AND_SERVICES.md` | Environment variables and external services. |
| `SECURITY_CHECKLIST.md` | Security controls and sign-off. |
| `TROUBLESHOOTING.md` | Recurring problems and fixes. |

Update `PROGRESS.md` and `SESSION_LOG.md` every slot, `TEST_LOG.md` on every run,
and `BUG_LOG.md` per defect.

## Commands

```bash
npm install          # install dependencies
npm run dev          # start the Next.js dev server
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm test             # vitest run --passWithNoTests
npm run build        # production build
```

Run `lint`, `typecheck` and `test` before every Pull Request. CI runs the same
commands in the `checks` job.

## Environment variables

Copy `.env.example` to `.env.local` and fill values locally. Names:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`,
`EMAIL_FROM`, SMTP settings, `APP_BASE_URL`, `INVITE_TTL_HOURS`,
`MAX_REQUEST_WORDS`, `MAX_FILE_MB`, `MAX_QUESTIONS_PER_ROUND`, `MOCK_MODE`,
`USE_FAKE_LLM`. See `docs/dev-a/ENV_AND_SERVICES.md`.

## Definition of done for a task

- The completion criteria for the task in the roadmap are met.
- `npm run lint`, `npm run typecheck` and `npm test` pass.
- No secrets committed; no files outside your ownership without approval.
- Contract updated through a contract PR if a shape changed; fixtures updated.
- Trust rules respected; permission checks on every write; RLS impact reviewed.
- Logs updated; PR reviewed and squash-merged into `develop`.
