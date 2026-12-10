# Dev A — Decisions and Sign-off

Owner: **Dev A** (Platform, Access and Security)
Last updated: **2026-12-10**

This register records local decisions and items that need team sign-off. The
published decisions PD-01..PD-20 live in `docs/MASTER_PLAN.md` section 0.5 and
are not duplicated here.

> Draft notice: the J-01 files are practical drafts written from the master plan
> because the original Appendices A–K were unavailable. They are **not** verbatim
> copies of those appendices.

## Local decisions

| ID | Date | Decision | Rationale | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| D-01 | 2026-12-10 | J-01 docs (AGENTS, dev-a logs, CI, PR template, CODEOWNERS, .env.example) are drafts, not Appendix copies | Appendices A–K unavailable; master plan used as the source | Dev A | Accepted (draft) |
| D-02 | 2026-12-10 | Branch model: `a/ b/ c/` per task, `contract/<topic>`, `fix/<dev>-<id>-<slug>`; never push to `main`/`develop` | Matches master plan sections 8.2–8.3 | Dev A | Accepted (draft) |
| D-03 | 2026-12-10 | CI job id and display name are both `checks` | Branch protection requires a status check named `checks` | Dev A | Accepted (draft) |
| D-04 | 2026-12-10 | CI runs on Node 22 LTS | Master plan says "current Node LTS"; confirm before locking | Dev A | Needs confirmation |
| D-05 | 2026-12-10 | `CODEOWNERS` keeps `@shrotmaurya-art` active for Dev A/shared; Dev B and Dev C ownership lines are **commented out** until their real GitHub usernames are provided | No invented handles; re-enable and replace `@TODO-dev-b` / `@TODO-dev-c` later | Dev A | Needs confirmation |
| D-06 | 2026-12-10 | Branch protection is **not** enabled yet | Must wait until CI has run green and the team reviews the configuration | Dev A | Pending |
| D-07 | 2026-12-10 | The PDF↔master-plan comparison was completed (see below) | Confirm the listed deviations before CP0 | Dev A | Needs confirmation |
| D-08 | 2026-12-10 | The Round 1 PDF is authoritative. Where `docs/MASTER_PLAN.md` differs, the PDF requirement governs; the six differences stay documented and nothing is silently downgraded. | User decision (PDF wins) | Dev A | Accepted |

## Branch protection — written fallback

If GitHub reports that private-repository branch protection requires an upgrade,
the team must choose and record one option below before claiming protection is in
place:

1. Claim GitHub Pro through the GitHub Student Developer Pack.
2. Make the repository public after confirming it holds no secrets.
3. Agree in writing that the team follows the rules by discipline.

Chosen option: **_Pending team agreement — record here._**

Rules to apply to `main` and `develop` when protection is available:

- Require a pull request before merging with 1 approval.
- Require review from Code Owners.
- Require the status check `checks`.
- Require branches to be up to date before merging.
- Block force pushes.
- Block deletion.

## Source comparison — AkatsukiBriefReady.pdf vs docs/MASTER_PLAN.md

Performed 2026-12-10 by extracting text from `AkatsukiBriefReady-1.pdf` (18 pages,
via `pypdf`) and comparing it with the DOCX-derived master plan. The PDF is
authoritative. No requirements in `docs/MASTER_PLAN.md` were modified during this
check.

**Matches (spot-checked):** trust rules 1–10; feature list F1–F29 and scope
labels; P0–P3 cut rules; AI pipeline stages; edge cases; database table groups
and key columns; roles capability matrix; file types and 10 MB limit; 1,500-word
and 8-question limits; testing targets; future-scope exclusions; privacy,
accessibility and known-limitations statements.

**Deviations / open items (confirm before CP0):**

> Per D-08 the PDF is authoritative. These bullets track differences to resolve;
> they are **not** accepted scope reductions. Where the PDF states a requirement
> (for example per-IP limits or the scheduled export), the PDF requirement is the
> one that will be implemented.

- **Team shape.** The PDF names four members and five work packages; the master
  plan reorganises into three builders and intentionally does not assign names.
  Which real person is Dev A/B/C, and who covers WP3 frontend and WP5 testing
  coordination, is still open (master plan Appendix A). This is a planning
  difference, not a reduced requirement.
- **Rate limits.** The PDF requires per-user **and per-IP** limits on analysis,
  invitations and uploads. The master plan (PD-12) makes per-IP limits
  best-effort/P2. **PDF wins: implement per-IP rate limits.**
- **Invitation email.** The PDF routes verification/reset/invitations through
  Supabase Auth email (custom SMTP if default limits are low). The master plan
  (PD-11) uses a separate SMTP/transactional sender for custom invitation tokens,
  pending Day-1 verification. **Implement the PDF route; add custom SMTP only if
  default limits require it.**
- **Scheduled export.** The PDF mentions a scheduled export of key tables plus
  one restore test. The master plan covers backups and the restore test but does
  not name the scheduled export explicitly. **PDF wins: include the scheduled
  export.**
- **F13/F14 priority wording.** The PDF feature table labels authentication and
  workspaces "Additional MVP", while its P0 list includes authentication,
  personal workspace and saved projects. The master plan follows the P0 list and
  splits F14 across P0 (personal) and P1 (team). Acceptable; recorded for clarity.
- **Milestones.** The PDF lists milestones as a future table; the master plan
  represents milestones as tasks with `is_milestone`. The PDF does not make
  milestones a current-build requirement, so this is an implementation choice, not
  a reduction.

## Items needing confirmation

- [ ] Dev B GitHub username (replace `@TODO-dev-b`).
- [ ] Dev C GitHub username (replace `@TODO-dev-c`).
- [ ] Node version used in CI (currently 22).
- [ ] Email provider / SMTP settings (`SMTP_*` names).
- [ ] Branch protection route (Pro / public / discipline-only).
- [x] Per-IP rate limits: implement per the PDF (D-08).
- [x] Scheduled export of key tables: include per the PDF (D-08).
- [ ] Real-person ↔ Dev A/B/C mapping and who covers WP3 frontend / WP5 coordination.
- [ ] Dev B and Dev C confirm they can clone and see `AGENTS.md` (IP-0).
