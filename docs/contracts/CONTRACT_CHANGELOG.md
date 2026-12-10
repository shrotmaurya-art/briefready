# Contract Change Log

#### 7.10 Contract change process

Any change to a contract document, shared schema, shared type, fixture, permission matrix or baseline schema is a Pull Request labelled contract-change that updates the document, the Zod schema, the fixture and CONTRACT_CHANGELOG in one go.
Additive changes (a new optional field, a new endpoint) need one approval from a consumer and are merged within the hour.
Breaking changes (rename, remove, type change, enum value removed) need approval from all three and a migration note in the changelog.
After CP2, prefer adding a field over changing one.
Consumers update their mocks in the same slot. A contract test fails the build if a fixture no longer matches its schema.
#### 7.11 Temporary implementations

Any mock, stub or placeholder is marked with a code comment TODO(DEP-xx) naming the dependency it waits for, so the team can search for them at each checkpoint. A checkpoint cannot pass while a TODO for a dependency due at that checkpoint remains. Mock rules are in Section 6.5.
#### 7.12 Integration checkpoints

| CP | When | What should be ready | Developers | What is connected | What is tested | Must pass to move on |
| --- | --- | --- | --- | --- | --- | --- |
| CP0 Contract freeze | End D1-S1 | Repository, branches, protection and CI; contracts 1 to 10 merged; fixtures; scaffold with placeholder pages and kernel stubs | A, B, C | Nothing yet; each developer runs the app locally in mock mode | Typecheck, lint, unit tests green; every fixture parses against its schema | Three approvals on the contract Pull Request; no open TODO inside contracts |
| CP1 Foundation | End D1-S3 | A: baseline database on staging, generated types, seed, real kernel, auth, RLS v1. B: pipeline unit-tested with fake LLM; analysis UI on fixtures. C: portal and questions UI on fixtures; Vercel skeleton; Playwright set up | A, B, C | B and C switch from stub guards to real guards and generated types; seed data available | Register, verify, login on staging; three cross-workspace read attempts blocked; unit tests per task; develop builds on Vercel | All of these green; B and C can read the seeded project through guarded routes |
| CP2 Vertical slice 1 | End D2-S1 | Workspace onboarding; project creation and shell; analysis saved with real LLM; draft questions; Q&A backend; real activity logger | A, B, C | Project shell hosts B’s and C’s pages; B’s draft questions appear on C’s page; logActivity real | Create or open project, paste sample, items with verified quotes, drafts, publish, seeded client sees question; same idempotency key twice gives one AI call | Path demonstrated on staging; every Confirmed item on 5 samples has a verified quote; no RLS leak on the path |
| CP3 Core loop (Day-2 fallback) | End D2-S3 | Paste, analyze, publish, client answers, re-analyze, edit brief, submit, both approve, locked; team and client invitations (at least copyable link); tasks and progress started | A, B, C | Re-analysis button to B’s endpoint; approvals to brief versions; DB lock trigger; real client invitation | Playwright demo path; RLS suite for P0 and P1 tables; approved version refuses edits through API and direct update; invitation negative cases | Demo path green on staging; no open severity-1 or 2 defects; develop merged to main and tagged v0.9-core |
| CP4 Feature freeze | End D3-S1 | Tasks, progress, files, activity, project deletion merged; every contract endpoint implemented or listed as cut | A, B, C | File upload and download across roles; activity hooks from all modules | File permission tests; progress maths; activity entries for key events | Staging healthy; remaining bugs triaged with owner and severity; no new features after this point |
| CP5 Release candidate | End D3-S2 | Full regression run; hardening done; documentation drafted | A, B, C | develop to main Pull Request opened | Unit, RLS, E2E, AI evaluation, keyboard and contrast checks, responsive check, restore test | Zero open severity-1 or 2 defects; test report and evaluation results committed |
| CP6 Final verification | End D3-S3 | Production deployed from main; README and architecture note; demo script | A, B, C | Production Supabase, Vercel, LLM key | Smoke test on production; demo rehearsed twice including the fake-LLM fallback | Demo path green on production; release tagged v1.0 |

## Entries

| Date | Change | Author |
| --- | --- | --- |
| 2026-12-10 | Initial contracts extracted from master plan version 1.0 | Dev A |
| 2026-12-10 | Pre-CP0 fix in `db-access-matrix.md`: added `OA` to `Select` on project child tables to match Section 1.7 `all` scope; noted creator auto-assignment on `projects` insert and `client_shared`-only constraint for client `resource_permissions` | Dev A |
