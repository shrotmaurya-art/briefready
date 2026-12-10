# Dev A — Environment and Services

Owner: **Dev A** (Platform, Access and Security)
Source: `docs/MASTER_PLAN.md` section 3.11.

`.env.local` is git-ignored. `.env.example` lists names with placeholder values
only. Add a new variable to `.env.example` in the same Pull Request that
introduces it. Never commit real secrets.

## Environment variables

| Name | Scope | Purpose | Owner | Placeholder |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser-safe | Supabase project URL | A | empty |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe | Supabase anon key | A | empty |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Service-role client (allow-listed services) | A | empty |
| `ANTHROPIC_API_KEY` | Server only | LLM calls | B (A stores) | empty |
| `ANTHROPIC_MODEL` | Server only | Sonnet-class model id | B | empty |
| `EMAIL_FROM` | Server only | Sender for invitation/notification email | A | empty |
| `SMTP_HOST` | Server only | SMTP host | A | empty |
| `SMTP_PORT` | Server only | SMTP port | A | empty |
| `SMTP_USER` | Server only | SMTP username | A | empty |
| `SMTP_PASS` | Server only | SMTP password / provider key | A | empty |
| `APP_BASE_URL` | Server | Builds invitation links | A | `http://localhost:3000` |
| `INVITE_TTL_HOURS` | Server | Invitation lifetime | A | `168` |
| `MAX_REQUEST_WORDS` | Server | Request length limit | B | `1500` |
| `MAX_FILE_MB` | Server | Max upload size | C | `10` |
| `MAX_QUESTIONS_PER_ROUND` | Server | Question cap per round | B | `8` |
| `MOCK_MODE` | Dev/test | Modules to mock: `platform,analysis,collab` | All | empty |
| `USE_FAKE_LLM` | Dev/test | Use saved AI samples | B | empty |

## External services

| Service | Used for | Owner | Notes |
| --- | --- | --- | --- |
| Supabase Auth | Email/password, verification, reset, sessions | A | Google sign-in is P3 |
| Supabase Postgres | Relational source of truth with RLS | A (tables by owner) | Default-deny RLS on every table |
| Supabase Storage | Private file buckets, signed URLs | C (policies reviewed by A) | Buckets stay private |
| Anthropic API | One structured-JSON analysis call per run | B | Server only; key never in browser |
| Email / SMTP provider | Invitation and notification email | A | Provider not yet confirmed |
| Vercel | Preview, staging and production hosting | C | Env vars hold keys |

## Continuous integration

> **Current status (2026-12-10): GitHub Actions CI is unavailable due to GitHub
> billing restrictions.** We are not enabling billing or upgrading to a paid plan,
> so workflows do not run on this account for now. Do not treat GitHub Actions as
> the gate. Run the checks locally before every Pull Request:
>
> ```bash
> npm run lint
> npm run typecheck
> npm test
> ```
>
> `.github/workflows/ci.yml` stays in the repo so CI can be switched on later
> without rework. Free alternatives are listed in `TROUBLESHOOTING.md`.

## Setup

```bash
cp .env.example .env.local   # then fill values locally (or use Copy-Item on Windows)
npm install
npm run dev
```
