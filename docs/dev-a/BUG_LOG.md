# Dev A — Bug Log

Owner: **Dev A** (Platform, Access and Security)
Source: `docs/MASTER_PLAN.md` section 10.4.

## Severity

| Severity | Meaning | Rule |
| --- | --- | --- |
| `sev-1` | Data leak, security hole, demo path blocked, `develop` or production down | Stop the line; fix or revert within 30 minutes |
| `sev-2` | A P0 or P1 feature is broken | Fixed in the same slot |
| `sev-3` | A P2 feature or an edge case is broken | Fixed before the next checkpoint if time allows |
| `sev-4` | Cosmetic | Fixed only if nothing else is waiting |

Every fixed `sev-1`, `sev-2` or `sev-3` defect gets a regression test in the same
Pull Request. Log every defect as a GitHub issue with a severity label
(`sev-1`..`sev-4`), an owner label (`dev-a`, `dev-b`, `dev-c`) and the checkpoint
label, and record it in the table below.

## Defects

| ID | Date | Sev | Area | Summary | Owner | Status | Fix PR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | _No defects logged yet._ | — | — | — |
