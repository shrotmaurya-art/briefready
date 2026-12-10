# Dev A — Integration Log

Owner: **Dev A** (Platform, Access and Security)
Source: `docs/MASTER_PLAN.md` section 7.12 (CP0–CP6) and task J-01 (IP-0).

## Integration points

| ID | What | When | Status | Evidence / notes |
| --- | --- | --- | --- | --- |
| IP-0 | Repository ready: Dev B and Dev C can clone, see `AGENTS.md`, and start branches from `develop` | After J-01 merges | **In progress** | Collaboration with Dev B and Dev C is established (2026-12-10); clone/`AGENTS.md` confirmation not yet logged |
| CP0 | Contract freeze: repo, protection, CI, contracts, fixtures, scaffold | End D1-S1 | Todo | |
| CP1 | Foundation: baseline DB, guards, auth, RLS v1, fixtures, Vercel skeleton | End D1-S3 | Todo | |
| CP2 | Vertical slice 1: onboarding, project shell, real analysis, drafts, Q&A backend | End D2-S1 | Todo | |
| CP3 | Core loop (Day-2 fallback): full paste-to-approval path on staging | End D2-S3 | Todo | |
| CP4 | Feature freeze: tasks, progress, files, activity, deletion | End D3-S1 | Todo | |
| CP5 | Release candidate: full regression, hardening, docs | End D3-S2 | Todo | |
| CP6 | Final verification: production deployed, demo rehearsed | End D3-S3 | Todo | |

## IP-0 confirmations

Record each confirmation with the developer's name and date. IP-0 becomes `Done`
only when both Dev B and Dev C have confirmed.

| Developer | Cloned + sees `AGENTS.md` | Date | Notes |
| --- | --- | --- | --- |
| Dev B | Pending | 2026-12-10 | Collaboration established; clone confirmation pending |
| Dev C | Pending | 2026-12-10 | Collaboration established; clone confirmation pending |

## Message sent to Dev B and Dev C (IP-0)

> The repo is ready. Clone it, switch to develop, copy `docs/dev-a` to
> `docs/dev-b` or `docs/dev-c` and keep your own logs there, read `AGENTS.md`.
> Branches are named `b/TASK-ID` or `c/TASK-ID`. Do not push to `main` or
> `develop`.
