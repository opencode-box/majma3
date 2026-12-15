# Implementation Plan: Majma3 v1

**Feature branch**: `001-majma3-mvp` · **Companion to**: `spec.md` (what and why), `tasks.md` (order)
**Target**: one Next.js service on Railway, one Postgres database on Neon, zero monthly cost.

---

## 1. Stack

| Layer | Choice | Why this, here |
| --- | --- | --- |
| Language / framework | **TypeScript, Next.js 15 (App Router), Node 22** | One deployable serves the server-rendered pages *and* the JSON API. Railway Free allows 3 services and each sleeps separately, so every extra service is another cold start on the first visit. |
| Why not Python | n/a | FastAPI + a separate frontend is two services, two cold starts, two deploy pipelines and no shared types. The owner's own work is React/Next (BookLibrary, the VirusAI web app), so this is also the stack he can read and maintain. |
| Styling | **Tailwind CSS v4** with logical properties only (`ps/pe`, `ms/me`, `start/end`) | RTL is the base direction (Constitution I.2). Logical properties mean the same classes work in both directions instead of a mirrored copy of the stylesheet. |
| Arabic type | **IBM Plex Sans Arabic** (self-hosted, subset, `next/font`) | Reads well at 16px, full Arabic coverage, no external font request on a cold start. |
| i18n | **next-intl**, `ar` at `/`, `en` at `/en` | Route-based locales, server-rendered, no client-side language flash. |
| Database | **Neon Postgres 17** | Already provisioned; scale-to-zero fits a beta's traffic; 1 GB and 100 CU-hours are enough for the first year of a small community. |
| ORM / migrations | **Drizzle ORM + drizzle-kit** on `@neondatabase/serverless` | No query engine binary, so cold starts stay cheap on a 0.5 GB container, and migrations are plain SQL files a person can read. |
| Auth | **Neon Managed Better Auth** | Managed REST auth whose users and sessions live in the same database (schema `neon_auth`), so there is no separate auth service to run, and auth state branches with the data. |
| Files | **Neon Object Storage** (S3 API, presigned uploads) | Covers and avatars, 5 GB free, same vendor, buckets branch with the database. Railway's 10 GB bucket is the overflow if images outgrow it. |
| Search | **Postgres FTS + `pg_trgm` + an Arabic normalisation function** | No extra service to pay for or wake up. Handles the hamza / taa-marbuta / alef-maqsura variation that Arabic users actually type (Constitution I.4). |
| Email | **Brevo or Resend free tier** (decide in Phase 0) | Verification mail and an optional digest. Needs a verified sender; the domain choice comes first. |
| Scheduled work | **GitHub Actions cron → guarded `POST /api/v1/internal/cron`** | Expire applications, close stale opportunities, send digests. No always-on worker, which the $5 credit cannot afford (Constitution IX.4). |
| Design layer | **Impeccable** (`pbakaus/impeccable`, Paul Bakaus's frontend design skill) | Installed into the repo in the UI phase and used as the design pass for the interface: layout, hierarchy, Arabic typography, empty and error states, then `critique` and `audit` on the result. It changes the frontend phase from assembling components into designing each screen against a written design system (`DESIGN.md` in the repo), which is the difference between an Arabic product and a translated template. Not installed tonight. |
| Tests | **Vitest** (units, route handlers) + **Playwright** (the core loop end to end) | The loop is the product. A broken apply → accept path is a broken launch. |
| CI | **GitHub Actions**: typecheck, lint, unit, migrate, deploy | Migrations run in CI, never on container boot, so a crash-looping container cannot corrupt the schema. |

## 2. Request flow

```
browser ──► Railway (Next.js container, 1 vCPU / 0.5 GB, sleeps when idle)
              │  server components render public pages
              │  route handlers serve /api/v1/*
              ├──► Neon Postgres (public schema: app data)
              ├──► Neon Managed Better Auth (neon_auth schema: users, sessions)
              ├──► Neon Object Storage (presigned PUT/GET for images)
              └──► Email provider (verification, digest)
GitHub Actions ──► migrate on main ──► cron: POST /api/v1/internal/cron (shared secret)
```

Nothing is stored in the container. A restart or a sleep loses nothing (Constitution IX).

## 3. Data model

Identity is owned by Managed Better Auth in the `neon_auth` schema. Everything below is the
application's own `public` schema, keyed by the auth user id. Two schemas, one database, one
connection.

### Enumerated types

```sql
project_kind      ('project','idea','open_source','startup')
project_stage     ('idea','prototype','mvp','launched','growing')
project_status    ('draft','published','archived','removed')
content_lang      ('ar','en','mixed')
member_role       ('owner','member')
opportunity_kind  ('co_founder','core_team','contributor','volunteer',
                   'freelancer','business_partner','mentor')
commitment        ('few_hours_week','part_time','full_time','flexible')
compensation      ('unpaid','equity','paid','open_to_discussion')
application_status('submitted','withdrawn','accepted','rejected','expired')
invitation_status ('pending','accepted','declined','expired')
collab_intent     ('join_project','find_team','offer_skill')
tag_kind          ('skill','interest','technology')
profile_role      ('member','moderator','admin')
account_status    ('active','suspended','deleted')
report_status     ('open','reviewed','actioned','dismissed')
```

### Tables

**profiles**, one per auth user.

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid pk | = auth user id |
| handle | citext unique | 3–30, `a-z0-9_`, reserved list blocked |
| display_name | text | optional, so handle-first identity works (open question 5) |
| headline | text(120) | |
| bio | text(600) | |
| avatar_url | text | object storage key, served via presigned GET |
| country, city | text | optional |
| experience_level | int 1–5 | junior → expert |
| open_to_collab | bool | drives the People filter and the Collaboration board |
| goals | text[] | the five goal flags from spec §2 |
| locale | text | `ar` / `en` |
| role | profile_role | member by default |
| status | account_status | |
| last_active_at, created_at, updated_at | timestamptz | |

**tags**, one vocabulary for skills, interests and technologies: `id, kind, slug, name_ar,
name_en, is_approved, usage_count`. Seeded with ~120 skills, ~40 interests, ~80 technologies.
`profile_tags(profile_id, tag_id, level smallint null)` and `project_tags(project_id, tag_id)`.

**categories** (domain: EdTech, Fintech, Security, Health, DevTools, Community, Other) and
**project_types** (delivery form: Web, Mobile, Desktop, SaaS, Open Source, AI, API/Dev Tools,
Cybersecurity, Design, Other), both `id, slug, name_ar, name_en, sort`. Two taxonomies because
the owner's document uses both and they answer different questions.

**projects**, one table for the four project-side kinds.

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid pk | |
| slug | text unique | ascii; auto `p-<short>` when the name is Arabic-only |
| owner_id | uuid → profiles | |
| kind | project_kind | |
| category_id, project_type_id | int → taxonomies | |
| name, tagline, description | text | description is markdown, sanitised on render |
| body_lang | content_lang | declared by the author, never machine-translated |
| cover_url | text | |
| website_url, repo_url, license | text | repo_url + license required when kind = open_source |
| stage | project_stage | |
| has_revenue | bool null | required when kind = startup |
| status | project_status | |
| published_at, created_at, updated_at | timestamptz | |
| view_count, follower_count | int | counter columns, updated in batches |
| search_text | text generated | `ar_normalize(name || tagline || description || tags)` |

**opportunities**, what a project needs: `id, project_id, created_by, role_title, kind,
description, commitment, compensation, compensation_details, positions_total, positions_filled,
status('open'|'closed'), created_at, closed_at`, plus `opportunity_tags(opportunity_id, tag_id)`.
`compensation` is NOT NULL (Constitution III.2); a check constraint requires
`compensation_details` when compensation is `paid` or `equity`.

**applications**, `id, opportunity_id, applicant_id, message, status, decided_by, decided_at,
created_at`. Partial unique index on `(opportunity_id, applicant_id) where status = 'submitted'`
gives the one-active-application rule at the database, not only in the handler.

**project_members**, `(project_id, profile_id)` pk, `role('owner'|'member')`, `role_title`,
`joined_at`. The owner row is created at publish.

**invitations**, `id, project_id, inviter_id, invitee_id, role_title, message, status, created_at`
for the People → invite path (US-06).

**project_updates**, `id, project_id, author_id, title, body, created_at`.

**project_followers**, `(project_id, profile_id)` pk.

**collaboration_listings**, the fifth content type: `id, profile_id, headline, pitch, intent,
commitment, status('draft'|'published'|'closed'), created_at`, with tags via `listing_tags`.

**notifications**, `id, profile_id, kind, actor_id, subject_type, subject_id, data jsonb,
read_at, created_at`.

**reports**, `id, reporter_id, subject_type, subject_id, reason, details, status, handled_by,
handled_at, created_at`. **blocks**, `(blocker_id, blocked_id)` pk.

**rate_limits**, `bucket text pk, window_start timestamptz, count int`, one row per
`(action, identifier, window)`.

### Indexes that matter

```sql
create index on projects (status, published_at desc) where status = 'published';
create index on projects (kind, status, published_at desc);
create index on projects (category_id, status) where status = 'published';
create index on projects using gin (search_text gin_trgm_ops);
create index on opportunities (project_id, status);
create index on opportunities (status, created_at desc) where status = 'open';
create index on applications (opportunity_id, status);
create index on applications (applicant_id, created_at desc);
create index on project_members (profile_id);
create index on notifications (profile_id, read_at, created_at desc);
create index on reports (status, created_at);
```

### Arabic search

```sql
create or replace function ar_normalize(t text) returns text
language sql immutable as $$
  select translate(
    regexp_replace(lower(coalesce(t, '')), '[\u064B-\u065F\u0670\u0640]', '', 'g'),
    'أإآٱةىؤئ', 'ااااهيوي'
  )
$$;
```

`search_text` is a generated column over the normalised fields; queries normalise the term the
same way and match with `%` on `pg_trgm` (tolerates typos like "مشرع") or with `plainto_tsquery`.
This is the one piece of real local engineering in v1, and it is what makes an Arabic product feel
Arabic rather than translated.

### Migration and seed

`drizzle-kit generate` → SQL files under `drizzle/`, applied by CI. Seeds: categories, project
types, tags, the reserved-handle list, and, for development only, twelve example projects
matching the owner's mockup (DevFlow, SecureBox, EduSpace and nine more). Example content is
labelled `is_example` and never reaches production data.

## 4. API surface

Base `/api/v1`. JSON in, JSON out. Errors: `{ "error": { "code": "...", "message": "...",
"fields": { "name": "..." } } }` with 400/401/403/404/409/422/429. Lists use cursor pagination
(`?cursor=&limit=`) and return `{ items, nextCursor }`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/sign-up` · `/auth/sign-in` · `/auth/verify` · `/auth/sign-out` | n/a | thin wrappers over Managed Better Auth, same-origin cookies |
| GET | `/me` | member | profile, roles, counts |
| PATCH | `/me` | member | profile fields |
| PUT | `/me/tags` | member | skills and interests |
| DELETE | `/me` | member | delete account (unpublishes projects, anonymises applications) |
| GET | `/profiles` | n/a | `?q=&skill=&open_to_collab=&sort=&cursor=` |
| GET | `/profiles/:handle` | n/a | public profile |
| GET | `/projects` | n/a | `?kind=&category=&type=&stage=&skill=&has_open=&q=&sort=&cursor=` |
| POST | `/projects` | member | create draft |
| GET | `/projects/:slug` | n/a | project page data |
| PATCH | `/projects/:id` | owner | edit |
| POST | `/projects/:id/publish` · `/archive` · `/unpublish` | owner | state changes |
| POST | `/projects/:id/convert-to-project` | owner | Idea → Project, same slug |
| GET/POST | `/projects/:id/opportunities` | public / owner | list, create |
| PATCH | `/opportunities/:id` · `/close` | owner | edit, close |
| POST | `/opportunities/:id/applications` | member | apply (rate-limited, unique) |
| DELETE | `/applications/:id` | applicant | withdraw |
| GET | `/projects/:id/applications` | owner | review queue |
| POST | `/applications/:id/accept` · `/reject` | owner | decide (idempotent) |
| GET | `/projects/:id/members` | n/a | team |
| DELETE | `/projects/:id/members/:profileId` | owner | remove |
| DELETE | `/projects/:id/members/me` | member | leave |
| GET/POST | `/projects/:id/updates` | public / member | timeline, post |
| POST/DELETE | `/projects/:id/follow` | member | follow |
| POST | `/invitations` · `/invitations/:id/accept` · `/decline` | owner / invitee | invite path |
| GET/POST | `/collaboration` | public / member | the fifth content type |
| GET | `/notifications` · POST `/notifications/read` | member | list, mark read |
| POST | `/reports` · `/blocks` · DELETE `/blocks/:id` | member | trust |
| POST | `/uploads/presign` | member | presigned PUT to object storage |
| GET | `/taxonomies` · `/tags?q=` | n/a | vocabularies, autocomplete |
| GET | `/admin/stats` · `/admin/reports` · POST `/admin/reports/:id/resolve` · POST `/admin/projects/:id/remove` · POST `/admin/users/:id/suspend` | admin | moderation |
| POST | `/internal/cron` | shared secret | expire applications, close stale roles, digest |
| GET | `/healthz` | n/a | liveness for Railway and uptime checks |

Conventions: mutations are idempotent where the UI can double-fire (accept, reject, follow);
`404` instead of `403` on anything private, so existence is not confirmed; every write checks
ownership server-side; every list endpoint caps `limit` at 50.

## 5. Auth and permissions

- **Sign-up**: email + password (min 10 chars) → verification link (24 h). Email verification is
  mandatory, because Managed Better Auth documents that "anyone can sign up by default" and has no
  restricted-signup switch yet (research §4).
- **Session**: httpOnly, same-site, secure cookie issued by the auth service; `middleware.ts`
  refreshes the session on navigation; server components read the session server-side only.
- **Linking**: on first sign-in a `profiles` row is created with the auth user id. If profile
  creation fails, the account is still valid and onboarding retries it.
- **Google sign-in**: optional, same profile creation path, enabled after the email flow works.

| Action | Anonymous | Member | Owner | Moderator/Admin |
| --- | --- | --- | --- | --- |
| read published project, profile, listing | ✔ | ✔ | ✔ | ✔ |
| read draft, applications, reports queue | n/a | no | own only | queue only |
| create project / listing / application | n/a | ✔ | ✔ | ✔ |
| edit or publish project | n/a | no | ✔ | takedown only |
| accept or reject application | n/a | no | ✔ | n/a |
| remove content, suspend account | n/a | no | n/a | ✔ |
| block a person | n/a | ✔ | ✔ | ✔ |

Authorisation is enforced in the route handler, not in the component tree. Row-level security is
deliberately not used in v1 (one trusted server, one database role); it is the next hardening step
if the app ever talks to the database from the client.

## 6. Deployment topology: Railway + Neon

**Neon** (one project `majma3`, region `eu-central-1`, closest to Egypt of the free regions):

- branches: `main` (production) and `dev`; a snapshot branch is taken before every destructive
  migration (Constitution IX.3).
- schema `public` (app) + `neon_auth` (managed auth).
- pooled connection string (`-pooler`) for the app; direct connection only for migrations.
- free-tier budget: 1 GB storage, 100 CU-hours/month, 5 GB egress, scale-to-zero. A beta site
  spends compute only while queries run; at the 0.25 CU minimum, 100 CU-hours is roughly 400 hours
  of awake compute in a month, ample for the first year.

**Railway** (one project, one service):

- service `web`: the Next.js standalone server, built from the repo `Dockerfile`, deployed on push
  to `main`. `healthcheckPath = /healthz`.
- Free plan reality, from Railway's own docs: services sleep after 5–10 minutes without outbound
  traffic and wake on the next request; $5 of credit per cycle covers roughly one 0.5 GB service
  running around the clock, and services stop when the credit is spent.
- therefore: no always-on worker, no websocket keep-alive, no uptime pinger every minute (a pinger
  keeps the container awake and spends the credit). A 5-minute pinger is explicitly rejected; a
  once-an-hour hit is acceptable if cold starts annoy real users, and that is measured, not assumed.
- environment variables: `DATABASE_URL`, `DATABASE_URL_UNPOOLED` (migrations), `NEON_AUTH_URL`,
  `NEON_AUTH_COOKIE_SECRET`, `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`,
  `S3_SECRET_ACCESS_KEY`, `EMAIL_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`,
  `NODE_ENV`.
- region: the one Railway assigns free services without a volume; if it can be chosen, match
  Neon's `eu-central-1` so every query is a short hop.

**GitHub**: `abdelrhmansilem/majma3`, `main` protected, CI on pull request, deploy on merge.

**CI/CD**:

1. PR: typecheck, lint, Vitest, Playwright against a Neon `dev` branch.
2. merge to `main`: `drizzle-kit migrate` against production (with the snapshot step), then Railway
   auto-deploys.
3. nightly GitHub Action: `POST /internal/cron`, expire applications at 14 days, close roles at 60
   days without activity, send digests.

**Observability**: Railway logs, `/healthz`, a small `/admin` stats page (signups, published
projects, applications, open reports). No paid APM in v1. Errors are logged with a request id.

**Backup and rollback**: Neon branch snapshot before each migration; Railway keeps previous
deployments for instant rollback; a weekly `pg_dump` to the Railway bucket once there is real data.

**Cost at launch**: $0. The first thing that would cost money is an always-on worker or a second
service, and neither is in the plan.

## 7. Risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Railway $5 credit runs out mid-month → services stop | medium | site down until reset | sleeping services, no workers, `/admin` usage note, alert at 80% of credit; static landing page can live on Railway's free static hosting if needed |
| Cold start of 2–3 s on the first visit | high | first impression | server-rendered skeleton, cache public pages, measure before optimising, hourly warm ping only if data says so |
| Arabic search quality | medium | discovery feels broken | the normalisation function + trigram, tested against a list of real queries before launch |
| Managed Better Auth maturity (no restricted signups, email delivery unclear) | medium | spam accounts, broken verification | Phase 0 verifies email delivery and signup limits; fallback is self-hosted Better Auth in the same Next app |
| One moderator, exam weeks | high | queue grows | report-only intake, admin screens in v1, 24 h response target, rate limits to reduce volume |
| Neon 1 GB storage | low near launch | limit | images in object storage, not the database; text-only project bodies |
| Scope creep (chat, AI, payments) | high | v1 never ships | out-of-scope list is binding (Constitution VI.2) |
| Owner's attention is split by exams | certain until Dec 16 | build slips | Phase 0–1 need almost no decisions; the nine open questions are answered in one sitting |

## 8. Constitution check

| Article | How the plan satisfies it |
| --- | --- |
| I Arabic first | `ar` at `/`, logical CSS properties, self-hosted Arabic font, `ar_normalize` in search |
| II Project is the unit | one `projects` table drives every page; profiles list projects, not claims; ranking has no paid input |
| III Honest listings | `compensation` NOT NULL + check constraint; licence and repo required for open source; takedown instead of edit |
| IV Free | no billing code anywhere in v1 |
| V Spec-driven | this document set; tasks map to spec IDs |
| VI One loop | tasks.md ships publish → discover → apply → accept before anything else |
| VII Moderation | reports, blocks, admin screens in Phase 6 of a 7-phase plan, before public launch |
| VIII Data | minimal collection, deletion path in the API, no tracking pixels |
| IX Operational | one service, sleeping, cron in Actions, snapshot before migration |
| X Readable and fast | SSR public pages, LCP budget, WCAG AA checklist in Phase 6 |
