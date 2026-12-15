# Tasks: Majma3 v1

Ordered so that something clickable exists at the end of every phase. No phase is a big bang, and
no task exists without a line in `spec.md`. Size: S ≤ half a day, M ≤ 1 day, L ≤ 2 days of agent
work with the owner only reviewing checkpoints.

**Rule**: a checkpoint is demonstrated in a browser, on the deployed URL, not on a laptop. If a
phase's checkpoint cannot be shown on the Railway URL, the phase is not done.

## Phase 0: The stack is in the air (day 1, about 4 hours)

| ID | Task | Depends | Done when | Size |
| --- | --- | --- | --- | --- |
| T001 | Init repo `majma3`: Next.js 15 + TS + Tailwind v4 + ESLint/Prettier, folder layout per plan, README from this doc set | n/a | `pnpm dev` runs; `pnpm build` clean | S |
| T002 | Neon project, branches `main` and `dev`, pooled + unpooled strings recorded | n/a | a `select 1` succeeds from the app | S |
| T003 | Drizzle config, empty first migration, `/healthz` route | T001, T002 | `/healthz` returns db:ok | S |
| T004 | Railway service from `Dockerfile`, env vars, `healthcheckPath`, public domain | T003 | the Railway URL serves the Arabic placeholder page | S |
| T005 | GitHub Actions: typecheck, lint, Vitest, deploy on `main` | T004 | a PR runs CI; a merge deploys | S |
| T006 | **Spike**: confirm Managed Better Auth, enable on `dev`, who sends the verification email, whether signup can be restricted, rate limits | T002 | a written answer with evidence, added to `research.md` | M |
| T007 | Choose the email provider (Brevo or Resend) and verify a sender | T006 | a test email arrives from the app's domain | S |

**Checkpoint A**, the real stack serves a page at a public URL, and auth + email are proven, not
assumed.

## Phase 1: The board can be read, before anyone logs in (1–2 days)

| ID | Task | Depends | Done when | Size |
| --- | --- | --- | --- | --- |
| T010 | Schema: taxonomies, tags, projects, tags join, enums, indexes; migration applied to `dev` | T003 | migration runs forward and back | M |
| T011 | Seed: categories, project types, ~240 tags, 12 example projects labelled `is_example` | T010 | seed is idempotent | S |
| T012 | Project page, server-rendered: header, tags, stage, owner, needs block, updates timeline | T011 | a page renders with JS disabled | M |
| T013 | Explore: kind switch, filters in the URL, sort, cursor pagination, empty state | T012 | filters survive refresh and a shared link | M |
| T014 | `ar_normalize` function, generated `search_text`, trigram index, search endpoint | T010 | "مشروع" / "مشروعات" / "مشرع" all find the same rows | M |
| T015 | Metadata: Arabic title/description, Open Graph image, sitemap, robots | T012 | a shared link shows an Arabic card | S |

**Checkpoint B**, `/explore` on the deployed URL lists twelve projects, filters work, search
tolerates Arabic spelling variants, and a project link previews correctly in WhatsApp.

## Phase 2: Identity (1–2 days)

| ID | Task | Depends | Done when | Size |
| --- | --- | --- | --- | --- |
| T020 | Auth wiring: sign-up, sign-in, verify, sign-out, session middleware, profile creation on first sign-in | T006 | a real email verifies and lands on onboarding | M |
| T021 | Onboarding: handle (reserved list), bio, skills, interests, goals, collaboration status | T020 | profile can be completed in under 2 minutes | M |
| T022 | Profile page `/u/:handle` + `/people` with skill and availability filters | T021 | a logged-out visitor can read a profile | M |
| T023 | Settings: profile, email, password, delete account | T021 | deletion unpublishes projects and anonymises applications | M |

**Checkpoint C**, a real person signs up with a real email, verifies, completes a profile, and the
profile link opens for anyone.

## Phase 3: Publishing (2 days)

| ID | Task | Depends | Done when | Size |
| --- | --- | --- | --- | --- |
| T030 | Create/edit project form: four kinds, conditional required fields, draft save, validation messages in Arabic | T021, T010 | a draft is invisible to a logged-out visitor (404) | L |
| T031 | Publish / unpublish / archive, slug generation, 90-day redirect on rename | T030 | old links keep working after a rename | M |
| T032 | Cover upload: presign, size/type limits, server-side re-encode | T030 | a 6 MB JPEG is refused, a 1 MB one is stored and served | M |
| T033 | Owner actions on the project page: edit, publish, unpublish, delete | T031 | every action reflected on the public page immediately | S |
| T034 | Idea → Project conversion, same slug, followers and applications kept | T031 | converted idea keeps its URL | S |

**Checkpoint D**, a real project, published by a real account, appears on Explore and can be
edited.

## Phase 4: The loop closes (2–3 days) · this is the MVP

| ID | Task | Depends | Done when | Size |
| --- | --- | --- | --- | --- |
| T040 | Opportunities: create/edit/close, compensation required, paid/equity detail rules, positions | T030 | an unpaid role shows "تطوع · بدون مقابل" on every surface | M |
| T041 | Apply: message 50–1500, one active application, no self-apply, rate limit | T040 | second application returns 409 | M |
| T042 | Owner review queue: accept/reject, idempotent, position decrement, auto-close | T041 | accepting twice creates one member | L |
| T043 | Members: list, leave, remove, role title shown on the project page | T042 | team is public on the project page | M |
| T044 | Owner dashboard: my projects, pending applications, open roles, last update | T042 | one screen answers "what needs me now" | M |
| T045 | Withdraw an application | T041 | withdrawn stops counting against a position | S |

**Checkpoint E (the one that matters)**, two real accounts complete the whole loop on the
deployed site: publish → discover → apply → accept → both see the same team. Nothing else in v1
counts as progress until this works.

## Phase 5: Reaching people (2 days)

| ID | Task | Depends | Done when | Size |
| --- | --- | --- | --- | --- |
| T050 | Notifications: table, generator on each event, header count, list, mark read | T042 | an accepted applicant sees it without a refresh | M |
| T051 | Invitations: owner invites a person from People, invitee accepts/declines | T022 | accepting an invitation creates a member | M |
| T052 | Collaboration listings: the fifth content type, with intent, commitment and skills | T022 | appears on the board and in filters | M |
| T053 | `/internal/cron` + nightly GitHub Action: expire at 14 days, close stale roles, digest | T041 | an aged application expires (test by clock) | M |
| T054 | Daily email digest, off by default | T053, T007 | digest respects the preference | S |

**Checkpoint F**, the loop runs without anyone watching it: notifications arrive, invitations
work, stale applications expire on their own.

## Phase 6: Trust, design, polish (3 days)

| ID | Task | Depends | Done when | Size |
| --- | --- | --- | --- | --- |
| T060 | Reports, blocks, admin queue and admin screens (projects, users, taxonomy) | T043 | a report is actioned from the UI, no SQL | M |
| T061 | Rate limits on signup, sign-in, applications, reports, uploads; abuse review of the last week | T060 | limits documented in `/admin` | S |
| T062 | **Impeccable design pass**: install the skill, write `DESIGN.md`, run the design pass screen by screen, then `critique` and `audit` on the result | T033, T060 | every screen reviewed; before/after screenshots kept | L |
| T063 | Accessibility: keyboard path through the loop, focus states, contrast, Arabic line height | T062 | the loop is completable with a keyboard only | M |
| T064 | Performance: LCP budget on a throttled phone, caching, cold-start skeleton | T062 | LCP under 2.5 s on 4G mid-range | M |
| T065 | English locale complete (`/en`) | T033 | no untranslated string in the loop | M |
| T066 | Error, empty and loading states; 404 and 500 pages in Arabic | T062 | no raw stack trace ever reaches a user | S |

**Checkpoint G**, a stranger can be moderated, the site reads well on a phone in both languages,
and the design decisions are written down in `DESIGN.md`.

## Phase 7: Launch (1–2 days, mostly non-code)

| ID | Task | Depends | Done when | Size |
| --- | --- | --- | --- | --- |
| T070 | Trust pages: terms, IP and ownership statement, privacy, **text needs the owner's approval before publishing** | T066 | pages live and linked in the footer | S |
| T071 | Private counters on `/admin`: signups, published projects, applications, open reports | T060 | numbers visible without SQL | S |
| T072 | Backup and rollback drill: restore a Neon branch, roll back a Railway deploy | T005 | both drills done once, documented | S |
| T073 | First-fifty outreach kit: invite copy, a WhatsApp/LinkedIn post, a short explainer in Arabic | n/a | three pieces the owner can post as-is | M |
| T074 | Launch checklist: sitemap submitted, OG verified, alerts on credit and errors, `/admin` in the owner's bookmarks | T071 | checklist signed off | S |

**Checkpoint H**, public launch.

## After v1 (needs a spec version bump)

P2 community feed (posts, comments, likes, follows of people) · in-app chat · AI matching ·
payments · verification badges · public API. Each one is a new spec section, not a task.
