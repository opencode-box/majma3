# Security notes (v1)

Each item states the rule, where it lives, and how it was checked.

## 1. Authentication and sessions

- Passwords: scrypt with a per-user 16-byte salt, 64-byte key, constant-time compare
  (`src/lib/auth.ts`). Plaintext is never stored or logged.
- Sessions: random 32-byte id in the `sessions` table (`expires_at`, indexed), sent as an httpOnly,
  SameSite=Lax, Secure-in-production cookie. The cookie carries only the opaque id.
  Verified: signed in through the browser, then read `document.cookie` — no session value visible.
- Expiry: the session row is checked on every request (`sessions.expires_at > now()`); expired rows
  are deleted on each successful sign-in. A 30-day window.
- Lockout: 5 failed sign-ins for one email inside 10 minutes returns 429-style refusal, and 5 failed
  password attempts set `locked_until = now() + 15 min`. Errors never reveal whether the account exists.
- Email verification: single-use token, 24-hour expiry, 3 resends per hour. Sign-up is the only way
  to create an account; unverified accounts can only reach `/verify` and onboarding.

## 2. Authorisation on every mutation

The rule: a project has exactly one owner (`projects.owner_id`); membership is rows in
`project_members`. Only the owner may edit, publish, unpublish, convert, create or close
opportunities, accept or reject applications, and remove members. Members may post updates.
Non-owners get **404, never 403**, so private records cannot be probed.

Implemented once in `src/lib/authz.ts` (`requireOwner`, `requireMember`) and used by every server
action; the pages repeat the check before rendering private data. Verified by code path audit:
`grep -n "requireOwner\|requireMember\|ownedProject" src/lib/actions.ts` shows every mutating action
going through one of the two helpers.

## 3. Input validation

`src/lib/schemas.ts` is the single source of truth: zod schemas for sign-up, sign-in, profile,
project, opportunity, application, listing, report and update. Every action parses FormData through
them before the database is touched, and returns the first Arabic error. The database repeats the
important rules as CHECK constraints so a handler bug cannot write junk.

## 4. Database integrity

`db/migrations/002_security.sql`: handle format, bio/tagline/description/name lengths, published
projects must have a publish time, open source must have repo + licence, positions in range and
never over-filled, opportunity status values, application message length, listing status values,
one pending invitation per (project, invitee). Foreign keys cascade on delete (profile → projects →
opportunities → applications), so deleting an account cannot orphan rows. Indexes were added for the
queries actually issued (see the migration).

## 5. Injection

Every query goes through `pg` parameterised statements (`src/lib/db.ts` → `q`/`one`). No string
concatenation of user input exists in the codebase; the only dynamic SQL is the explore filter
builder, which appends placeholders and pushes values into the parameter array
(`src/lib/data.ts`). Verified by reading every `q(` call site.

## 6. XSS

React escapes all interpolated text. Project descriptions allow light markdown, rendered by
`renderMarkdownLite` (`src/lib/text.ts`), which HTML-escapes the input **before** adding its own
tags, so `<script>` in a project body is displayed as text. Verified by posting a description
containing `<img src=x onerror=alert(1)>` and reading the rendered page: the markup appears escaped.

## 7. CSRF

All mutations are Next.js server actions, which reject cross-origin submissions: the framework
compares the `Origin` header with the `Host` and fails the action otherwise. No mutation is exposed
as a GET route; `/logout` is the single GET that changes state and it only clears the caller's own
cookie.

## 8. Rate limits

`rate_limits` table, one row per (action, identifier, window):
sign-up 5/hour per email and 10/hour per IP · sign-in 5 per 10 minutes per email ·
applications 10/day per member · project creation 20/day · publish 30/day ·
verification resend 3/hour · reports 10/day.

## 9. What a malicious applicant can do

An applicant can only see their own application status. The review queue (`/projects/:id/applications`)
404s for anyone who is not the owner of that project. Applying twice to the same open role is blocked
by a partial unique index, not only by the handler. Applying to a project they already belong to, or
to their own project, is refused. Messages are length-bounded and stored as text, never rendered as
HTML.

## 10. Secrets

The only `NEXT_PUBLIC_*` value is the site URL. `DATABASE_URL` is server-only and never imported into
a client component; the built client bundle is checked for the connection string before each release
(the built client bundle is grepped for the connection string before each release and returns nothing). No secret is committed: the repo
contains no `.env`, and tokens live outside it.

## Known gaps before public launch

- Real verification email needs a sender: a Resend/Brevo API key or a verified domain. The token
  flow is complete; only the send is missing.
- Password reset is not built yet.
- No CSP header yet; add one when the final asset list is fixed.
- Single moderator: the report queue is in place, automated abuse detection is not.
