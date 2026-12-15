# The backend, end to end

**The shape of a request.** A browser posts a form to a server component. That form is bound to a
server action — a function that runs on the server, never in the browser — so the first thing the
action does is establish who is asking (the session cookie, read server-side, never trusted from the
body). The raw `FormData` is then parsed by a zod schema in `src/lib/schemas.ts`, which is the single
source of truth for what any input may contain; a failure returns the first Arabic error and the
action stops. Authorisation is decided next, in `src/lib/authz.ts`, before any write: owner, member,
or 404. Only then does the action reach the query layer (`src/lib/db.ts`), which issues parameterised
SQL through `pg` to Neon Postgres. The database enforces the same rules again as CHECK constraints,
unique indexes and foreign keys, so a bug in a handler cannot write a row the product would not allow.
The action ends by redirecting, and the next page is rendered on the server with fresh data.

Nothing in this path runs in the browser, and no route trusts a client-supplied identity, price,
role or ownership claim.

## Public pages (server-rendered, no account)

| Route | What it does | Inputs | Authorisation | Returns | Tables |
| --- | --- | --- | --- | --- | --- |
| `/` and `/en` | Landing: hero, three claims, six latest projects | none | public | HTML | projects, profiles, categories, project_types |
| `/explore` | The board: filters in the URL, Arabic search, sort, cursor | `q, kind, category, type, stage, skill, has_open, sort` | public | HTML | projects, categories, project_types, project_tags, opportunities |
| `/projects/:slug`, `/ideas/:slug`, `/open-source/:slug`, `/startups/:slug` | Project page: kind, stage, tags, needs block, team, activity | slug in path | public if published; draft only for members | HTML + OG | projects, project_tags, project_members, opportunities, applications, project_updates, project_slug_history |
| `/opportunity/:id` | One role with its compensation and the apply form | id in path | public read | HTML | opportunities, projects, applications |
| `/people` | People search by skill and availability | `q, skill, open` | public | HTML | profiles, profile_tags, tags |
| `/u/:handle` | Profile: bio, skills, collaboration status, published projects | handle in path | public | HTML + OG | profiles, profile_tags, projects, project_members |
| `/collaboration` | The fifth content type: people offering themselves | none | public | HTML | collaboration_listings, listing_tags, profiles |
| `/healthz` | Liveness for Railway | none | public | JSON `{status,db}` | — (runs `select 1`) |
| `/sitemap.xml`, `/robots.txt` | Crawl surface | none | public | XML / text | projects, profiles |

## Identity

| Action | What it does | Inputs | Authorisation | Returns | Tables |
| --- | --- | --- | --- | --- | --- |
| `signUp` | Creates an unverified account and a stub profile, opens a session, issues a 24h token | email, password (10+) | public, 5/h per email, 10/h per IP | redirect to `/verify` | app_users, profiles, sessions, rate_limits |
| `signIn` | Verifies the password, resets counters, prunes expired sessions, opens a session | email, password | public, 5 per 10 min per email, lockout after 5 failures | redirect to `/dashboard` | app_users, sessions, profiles, rate_limits |
| `signOut` | Deletes the session row and clears the cookie | none | the session holder | redirect `/` | sessions |
| `verifyEmail` | Consumes a single-use token inside 24h and activates the account | token | token holder | redirect to `/onboarding` | app_users |
| `resendVerification` | Issues a new token | none | signed-in, unverified, 3/h | redirect to `/verify` | app_users, rate_limits |
| `saveProfile` | Handle, display name, headline, bio, skills, goals, availability | handle, bio (40+), skills[], goals[] | signed-in, handle unique, reserved list blocked | redirect to `/dashboard` | profiles, profile_tags, tags |
| `deleteAccount` | Unpublishes projects, anonymises applications, scrubs the profile | none | the account holder | redirect `/` | profiles, projects, applications, app_users, sessions |

## Projects and publishing

| Action | What it does | Inputs | Authorisation | Returns | Tables |
| --- | --- | --- | --- | --- | --- |
| `createProject` | Creates a draft of one of four kinds | name, kind, tagline, description, category, type, stage, urls, licence, tags | signed-in, 20/day | redirect to dashboard | projects, project_members, project_tags |
| `updateProject` | Edits a project, moves the slug and keeps a redirect when the name changes | same fields + id | **owner only** | redirect to dashboard | projects, project_slug_history, project_tags |
| `publishProject` | Publishes when the kind's required fields are present | id | **owner only**, 30/day | redirect | projects, rate_limits |
| `unpublishProject` | Returns the project to draft, keeps members and applications | id | **owner only** | redirect | projects |
| `convertIdea` | Idea → Project in place, same slug and followers | id | **owner only** | redirect | projects |
| `followProject` | Toggles following and keeps the counter honest | id | signed-in | redirect back | project_followers, projects |
| `postUpdate` | Posts an update, bumps activity, notifies followers | project_id, title, body | **member or owner** | redirect to project | project_updates, projects, notifications |
| `reportContent` | Files a report against a project, profile, update or role | subject_type, subject_id, reason, details | signed-in, 10/day | redirect back | reports, rate_limits |

## Collaboration: roles, applications, team

| Action | What it does | Inputs | Authorisation | Returns | Tables |
| --- | --- | --- | --- | --- | --- |
| `createOpportunity` | Opens a role; compensation is required and paid/equity need detail | project_id, role_title, kind, description, commitment, compensation(+details), positions | **owner only** | redirect | opportunities, rate_limits |
| `closeOpportunity` | Closes a role by hand | id | **owner only** | redirect | opportunities |
| `applyToOpportunity` | Applies with a real message; notifies the owner | opportunity_id, message (50–1500) | signed-in, not the owner, not a member, one open application per role, 10/day | redirect | applications, notifications, rate_limits |
| `withdrawApplication` | Withdraws before a decision | id | **applicant only** | redirect | applications |
| `decideApplication` | Accepts (creates the member, fills the position, auto-closes the role) or rejects | application_id, decision | **owner only**, idempotent | redirect to queue | applications, project_members, opportunities, notifications |
| `updateMemberRole` | Renames a member's role title, notifies them | project_id, profile_id, role_title | **owner only** | redirect | project_members, notifications |
| `removeMember` | Removes a member and notifies them | project_id, profile_id | **owner only** | redirect | project_members, notifications |
| `leaveProject` | A member leaves on their own | id | **member only** | redirect | project_members |
| `invitePerson` | Invites someone from People or a collaboration listing | project_id, invitee_id, role_title, message | **owner only**, 20/day, one pending per pair | redirect back | invitations, notifications, rate_limits |
| `respondInvitation` | Accepts (becomes a member) or declines | id, decision | **invitee only** | redirect | invitations, project_members, notifications |
| `createListing` | Publishes a collaboration listing | headline, pitch, intent, commitment, tags | signed-in | redirect | collaboration_listings, listing_tags |
| `closeListing` | Closes one's own listing | id | **listing owner** | redirect | collaboration_listings |

## Notifications

| Action | What it does | Inputs | Authorisation | Returns | Tables |
| --- | --- | --- | --- | --- | --- |
| `markNotificationsRead` | Marks one or all read | id (optional) | **the recipient** | redirect | notifications |

Notifications are written by the actions that cause them (application received, accepted, rejected,
invitation received/accepted/declined, role changed, project update) and are read only by their
recipient: the list query is filtered by `profile_id`, and the header count too.

## Query layer

`src/lib/data.ts` holds every read that a page needs: `exploreProjects` (the only dynamic SQL, and it
only appends placeholders), `projectBySlug`, `projectMembers`, `projectOpportunities`, `projectTags`,
`projectUpdates`, `projectActivity` (the timeline union), `peopleList`, `taxonomies`, `myOwnedProjects`.

`src/lib/db.ts` holds one pooled `pg` client, created lazily and reused across requests, with SSL for
Neon. Every call is `q(text, params)` or `one(text, params)`; no string interpolation of user input
exists anywhere in the codebase.

## Rate limits and where they are enforced

`rate_limits` is one row per (action, identifier, window), incremented atomically in a single upsert.
Sign-up 5/h per email and 10/h per IP · sign-in 5 per 10 min per email · applications 10/day ·
project creation 20/day · publish 30/day · invitations 20/day · reports 10/day · verification resend 3/h.
