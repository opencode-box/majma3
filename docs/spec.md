# Feature Specification: مَجمَع (Majma3) v1

**Feature branch**: `001-majma3-mvp`
**Status**: Approved for build — owner delegated all open questions ("ردي على الأسئلة اشتغل باللي انت عايزه", 2026-12-15)
**Decisions (2026-12-15)**: the ten open questions in §12 are answered with the recommended option and are now part of the spec.
1. Collaboration is a person-side listing on the same board — **yes**.
2. Idea → Project converts in place, same slug, followers and applications kept — **yes**.
3. Startup = paying customers, a registered company, or funding, asked as a question in the form — **yes**.
4. Everyone may join and read; only digital products are listed in v1 — **yes**.
5. Handle-first identity, display name optional — **yes**.
6. An owner need not answer every application; applications expire at 14 days with a day-7 reminder — **yes**.
7. No verification badges at launch; email verification plus a report queue — **yes**.
8. One moderator, two hours a week planned; admin screens ship in v1 — **yes**.
9. Egypt-first seeding for the first fifty projects, pan-Arab positioning — **yes**.
10. Domain: `majma3.com` if free, otherwise `majma3.app`; launch URL is the Railway domain until a domain is bought.

**Build-time deviations (recorded, reversible)**
- Auth is self-hosted (scrypt password hashes, `sessions` table, httpOnly cookie) instead of Neon
  Managed Better Auth. Reason: managed auth could not be verified in Phase 0 and would add a second
  identity store; sessions now live in the same database and branch with it. Same user-facing rules:
  email + password (10+ chars), verification before onboarding, 5 failed sign-ins per 10 minutes.
- No email provider is wired yet (no verified sender domain). The verification link is therefore
  shown on `/verify` itself until a provider is added. Everything else in US-01 holds.
- Mutations are Next.js server actions (server-side authorisation, same-origin, CSRF-protected by the
  framework) rather than a full JSON API surface. `/healthz`, `/sitemap.xml`, `/robots.txt` are routes;
  the JSON API of plan §4 lands with the public API work after v1.
- Example projects are seeded with `is_example = true`, shown with a "مثال" badge, and removed with
  `delete from projects where is_example`.

**Input**: Owner's concept document**Input**: Owner's concept document (27 KB, Arabic, received 2026-12-15); live check of the four
named competitors on 2026-12-15 (see `research.md` for quotes and URLs).
**Owner**: Abdelrhman Silem

---

## 1. Problem

An Arabic-speaking person who is building something has no single place to show it to the people
who could join it. The owner's document names the six failures, and they are the right six:

1. No place to present a project to the audience that would care.
2. Hard to find people with the skills the project needs.
3. Collaboration opportunities between builders and talent are scattered across WhatsApp groups,
   LinkedIn feeds and Discord servers.
4. New Arabic projects are hard to discover.
5. Students, small business owners and freelancers do not have the network that would carry them.
6. Open source projects need contributors but are invisible outside their own community.

The cost of that gap is not "I could not find a website". It is a project that stalls at 60%
because the one missing skill was never found, and a designer who never gets a first real project
to point at.

## 2. Who it is for

Segmented by **goal**, not profession (owner's §7, kept as written):

| Goal (UI label) | Arabic | Who | What they do on Majma3 |
| --- | --- | --- | --- |
| I want to build | عندي فكرة وعايز أنفذها | student, employee with an idea | publishes an Idea, states the roles needed, reviews applicants |
| I have a project | عندي مشروع وعايز أكبره | indie builder, small team | publishes a Project, posts opportunities, posts updates |
| I want to contribute | عايز أشارك في مشاريع | developer, designer, security researcher | browses Open Source and Projects, applies, contributes |
| I want to find a team | عايز ألاقي ناس أشتغل معاها | early-career talent | publishes a Collaboration listing, applies to opportunities |
| I want to discover | عايز أكتشف منتجات وأفكار | anyone, incl. investors and supporters | browses, follows, gives feedback |

One person holds several goals at once, so goals are profile flags, not account types.

**Primary audience for the first fifty projects** (a recommendation, not from the document):
Egypt-based computer-science students and early-career developers and designers who already have
a half-built thing and no team. They are reachable by hand, they are already on the platform's
side of the problem, and they are the group the four competitors serve worst.

**Secondary**: open source maintainers in the Arab world who need contributors, and small digital
product owners who need a marketer or a partner.

## 3. The five content types

The document defines five. Four are project-side objects and one is a person-side object, which
the document does not say and which matters for the data model:

| # | Type | Arabic | What it is | Owned by | Lifecycle |
| --- | --- | --- | --- | --- | --- |
| 1 | Project | مشروع | A digital product that exists in some form: web, mobile, desktop, SaaS, API, AI tool, security tool, design product | its builder | draft → published → archived |
| 2 | Idea | فكرة | A plan with nothing built yet; needs validation and people before code | its author | draft → published → (converted to Project) → archived |
| 3 | Open Source | مفتوح المصدر | A public repository that needs contributors; requires a repo URL and a licence | its maintainer | published → archived |
| 4 | Startup / Business | ستارت أب / بيزنس | A venture with a company or customers around it, looking for partners, growth help or first hires | its founder | published → archived |
| 5 | Collaboration | تعاون | A **person** offering themselves to projects, or asking for a team: skills, commitment, what they want to work on | that person | draft → published → closed |

**Design correction (needs the owner's yes, question 1 in §12).** Type 5 is not a project. It has
no project page, no members and no opportunities; it has an owner, skills, a commitment level and
an intent. Modelling it as a project would force a fake project record behind every person who is
simply available. So it is modelled as a `collaboration_listings` object attached to a profile,
shown on the same board and through the same filters, and it counts as one of the five types the
user sees.

**Keeping the four project kinds exclusive**, the rule the UI states and the publish form
enforces:

- **Idea**: nothing is built. There is no URL to open.
- **Project**: something is built and openable, and there is no company or revenue behind it.
- **Open Source**: the repository is public and the need is contribution, not hiring.
- **Startup**: there are paying customers, a registered company, or funding.

An Idea can be converted into a Project in place, keeping its slug, followers and applications.

**What every project page carries** (owner's §3A, unchanged): name, tagline, description, cover,
category, project type, stage, website, repository, tech stack, owner, team, looking-for roles,
goals, updates. Two taxonomies are kept separate because the document uses both: **category** is
the domain (EdTech, Fintech, Security, Health…), **project type** is the delivery form (Web,
Mobile, Desktop, SaaS, Open Source, AI, API/Dev Tools, Cybersecurity, Design, Other).

## 4. What makes it different, and what does not

The owner's document proposes "the project is the centre, not the person" as the differentiator.
It is the right design principle. It is **not** a differentiator, and the competitive check shows
why:

| Platform | What it actually is | Language / region | Core objects | Why it does not own Majma3's ground |
| --- | --- | --- | --- | --- |
| **NOUH** nouh.app | Idea or project page, roles with scope/time/pay, applicants with a fit score and reasons, team space with milestones, tasks, updates; founders, professionals, companies; free | Arabic-first (MSA), pan-Arab | project, role, applicant, team | It already *is* "project-centred", in Arabic, and it already ships the V2/V3 features Majma3 defers. This is the direct competitor. |
| **Axonode** axonode.org | "Community that brings together developers, designers and creators around projects. Share your idea, form your team." | English, team appears Turkish | idea, project, team | Same thesis as Majma3, but not Arabic and not Arab-facing. |
| **Showwcase** showwcase.com | Developer portfolio on a custom domain, communities, threads, opportunities, paid Elite job tier | English, global | profile, community, job | Developer-only and jobs-first. Competes for attention, not for the Arabic project board. |
| **Engage Egypt** egyptengage.com | Public Services, People, Startups (with co-founder and hire roles), Requests, a board, and an MCP endpoint so a member's AI agent can act for them | Arabic + English, Egypt only | startup, role, service, request | Already has startup pages with roles, and agent access. Commerce-heavy, no open source, no idea object. |

So "project-centric" is table stakes by 2026. Four claims survive the comparison, and they are
what the product should be pitched and built on:

1. **Open source is a first-class object.** Repository, licence, and needs at issue level: "this
   repo needs a docs maintainer, three good-first-issues, and a reviewer for PRs". None of the
   four does contribution as a core object.
2. **Collaboration is not a job.** NOUH tells applicants to apply "knowing the pay upfront";
   Engage Egypt sells services with prices. Majma3 treats unpaid, equity and open source
   collaboration as the normal case, with paid as one honest option out of four. That is the
   student, the contributor, and the pre-revenue co-founder.
3. **Public, indexable Arabic project pages.** Pages that answer Arabic searches. A distribution
   strategy, not a feature: the Arabic web has very little structured, crawlable project content.
4. **An idea can be criticised before it becomes a team.** Idea pages collect feedback and a first
   collaborator; the others move straight to hiring.

None of the four is a moat, and Majma3 will not have one at launch either. What it can have is
the first fifty real projects and the habit of the people who posted them. That is earned by hand,
one community at a time, not by a feature list. The spec below is built to make that possible and
to not get in its way.

## 5. Success metrics

**North star**: successful collaborations per month, an application accepted, and thirty days
later the project still has at least two active members.

| Metric | Definition | v1 target (first 90 days) |
| --- | --- | --- |
| Activated users | completed profile **or** published a project | 120 |
| Published projects | published, not draft, not removed | 50 |
| Applications | submitted, not withdrawn | 150 |
| Acceptance rate | accepted / decided applications | 25–40% |
| Opportunities stating compensation | share of opportunities with the field filled | 100% (required field) |
| Returning users | signed in on 2+ distinct weeks | 30 |
| Project updates | updates posted by projects with ≥2 members | 40 |
| Spam and fake listings | reports upheld per 100 published projects | < 5 |

Signups alone are not a metric. A signup with no profile and no project is a bounce with an email.

## 6. User stories and acceptance criteria

Priority follows the owner's document: P0 and P1 together are v1; P2 is the next release.

### P0: the platform exists

**US-01 · Create and verify an account**
As a visitor I want an account with a verified email so that my projects and applications belong to
a real identity.

- Given a visitor on `/`, when they submit a display name, email and password of 10+ characters,
  then an account is created as `unverified` and a verification email is sent within 30 seconds.
- Given an unverified account, when they open any authenticated route, then they are sent to
  `/verify` with a resend action on a 60-second cooldown.
- Given a valid verification link opened within 24 hours, then the account becomes `active` and
  the person lands on onboarding.
- Given an expired or already-used link, then the page says which, and offers a new link.
- Given five failed sign-ins for one email within 10 minutes, then further attempts are refused
  for 15 minutes with a message that does not reveal whether the account exists.

**US-02 · Complete a profile**
As a new member I want a profile with a handle, bio, skills, interests, links and a collaboration
status so that the right people and projects can find me.

- Given onboarding, when I choose a handle, then it is unique, 3–30 characters of `a-z0-9_`,
  not in the reserved list (`admin`, `api`, `settings`, `u`, `projects`…), and case-insensitive
  unique.
- Given a profile, when it has a handle, a bio of 40+ characters and 3+ skills, then it is marked
  complete and the person is counted as activated.
- Given links, when I enter GitHub, LinkedIn or a website, then each is validated as a URL on the
  expected domain and shown as an icon, not as raw text.
- Given a public profile, when a logged-out visitor opens `/u/:handle`, then it renders server-side
  with name, bio, skills, collaboration status and published projects, and no private data.

**US-03 · Publish a project**
As a builder I want to create a project of one of the four kinds, save it as a draft and publish it
so that it has a page people can find.

- Given the create form, when I choose a kind, then the required fields change to that kind's set:
  all kinds need name, tagline (60–120 chars), description (200+ chars), category, project type,
  stage; Open Source additionally needs a public repository URL and an SPDX licence; Startup
  additionally needs the stage and whether it has revenue.
- Given a draft, when I open the project URL while logged out, then I get a 404, not a preview.
- Given publish, when required fields are missing, then publish is refused with each missing field
  named, and the draft is kept.
- Given a published project, when I rename it, then the slug changes only if I confirm, and the old
  slug redirects permanently for 90 days.
- Given a published project, when I unpublish it, then it leaves every list and its URL returns 404
  while keeping its applications and members intact.

**US-04 · Read a project page**
As anyone I want a project page that shows what the thing is and what it needs so that I can decide
in ten seconds whether to care.

- Given a published project, when the page renders, then it shows kind, stage, tags, owner, team,
  open opportunities with compensation, and the update timeline, server-rendered, with an Arabic
  `<title>`, description and Open Graph image.
- Given the page, when I am logged out, then I can read everything and the primary action is
  "apply" or "sign in to apply", never a blank wall.
- Given any page, when I see content I want removed, then a report action is reachable in one tap.

**US-05 · Discover projects**
As a contributor I want to filter and search projects so that I find the ones that need what I have.

- Given `/explore`, when I filter by kind, category, project type, stage, skill, or "has open
  opportunities", then the filters are in the URL, survive a refresh and a shared link.
- Given a search term, when I type "مشروع" or "مشروعات" or "مشرع", then results match regardless of
  hamza form, taa marbuta and alef maqsura, and diacritics are ignored.
- Given results, when I sort by latest or by activity, then "activity" means published within 30
  days, or an update, an opportunity or a member added within 30 days.
- Given no results, then the empty state offers to clear filters and to post the need as a request.
- Given a warm database, then a filtered page returns in under 500 ms at p95.

**US-06 · Discover people**
As a founder I want to search people by skill and availability so that I can invite the right person.

- Given `/people`, when I filter by skill and collaboration status, then only matching profiles
  appear, each showing handle, headline, top three skills and their most recent project.
- Given a profile, when I open it, then I can see whether they are open to collaborating and what
  kind of work they want, and I can send an invitation to one of my projects.

### P1: the loop closes

**US-07 · Post an opportunity**
As a project owner I want to state exactly what I need so that applicants know what they are
answering.

- Given a published project, when I add an opportunity, then role title, role kind (co-founder,
  core team, contributor, volunteer, freelancer, business partner, mentor), description, required
  skills, commitment, number of positions and compensation type are all required.
- Given compensation "paid", then a rate or range is required; given "equity", then a percentage or
  "to discuss" is required; given "unpaid", the UI labels it "تطوع · بدون مقابل" wherever it
  appears, including on cards and in search.
- Given positions filled, when the last position is filled, then the opportunity closes
  automatically and shows "مكتمل" instead of disappearing.

**US-08 · Apply**
As a contributor I want to apply to an opportunity with a real message so that the owner can judge
me by more than a profile.

- Given an open opportunity, when I apply, then a message of 50–1500 characters is required, one
  active application per opportunity is allowed, and I cannot apply to my own project or to a
  project I am already a member of.
- Given a successful application, then the owner gets a notification and I see "قيد المراجعة" on
  the project page and in my dashboard.
- Given 10 applications in 24 hours, then further applications are rate-limited with a clear
  message.

**US-09 · Review applications**
As an owner I want to accept or reject applicants so that a team actually forms.

- Given my project's applications page, when I open it, then each application shows the applicant's
  handle, skills, projects, collaboration status and message, newest first.
- Given accept, then a project member is created with the opportunity's role title, the position
  count decrements, and the applicant is notified; accepting twice is idempotent and does not
  create a second member.
- Given reject, then the applicant is notified with the project name and no reason is required;
  the record is kept for 90 days for the audit trail.
- Given a request from a non-owner, then the response is 404, not 403, so that private application
  data is not even confirmed to exist.

**US-10 · Withdraw**, as an applicant I can withdraw before a decision; the owner sees it as
withdrawn and it stops counting against the position.

**US-11 · See the team**, as anyone I can see a project's members with their role titles; a member
can leave, an owner can remove a member, and the member is notified in both cases.

**US-12 · Notifications**, as a member I get an in-app notification for: application received,
application accepted, application rejected, new member joined, opportunity closed, invitation
received. Unread count in the header, mark one or all read, and an optional daily email digest
that is off by default.

**US-13 · Owner dashboard**, as an owner I see my projects with view counts, pending applications,
open opportunities and the last update date, and I can jump straight to the pending queue.

**US-14 · Report and block**, as anyone I can report a project, profile, update or opportunity
with a reason and details, and block a person so that neither of us sees the other's content. An
admin queue lists open reports with the reported content inline.

**US-15 · Post an update**, as an owner or member I can post an update on the project so that
followers and applicants see it is alive; updates appear on the project page and notify followers.

### P2: after v1

Feed posts, comments, likes, following people, a following-based home feed, and saved searches.
The owner's document puts these at P2 and this spec agrees; the community feed must stay attached
to projects and achievements, not become a general posting surface.

## 7. Pages

Public, no account:

- `/` landing, Arabic, the three example cards from the owner's mockup, real projects only once
  they exist (labelled as examples before that)
- `/explore`, projects, ideas, open source, startups in one board with a kind switch
- `/projects/:slug`, `/ideas/:slug`, `/open-source/:slug`, `/startups/:slug`, the project page,
  same component, different chrome
- `/people`, `/u/:handle`
- `/collaboration`, the person-side listings
- `/categories/:slug`, `/skills/:slug`
- `/login`, `/signup`, `/verify`, `/forgot-password`

Authenticated:

- `/onboarding`, profile, skills, interests, goals
- `/dashboard`, my projects, my applications, my invitations
- `/projects/new`, `/projects/:id/edit`, `/projects/:id/applications`, `/projects/:id/opportunities`
- `/settings/profile`, `/settings/account` (email, password, delete account)
- `/notifications`

Administration:

- `/admin`, counts, open reports, recent signups
- `/admin/reports`, `/admin/projects`, `/admin/users`, `/admin/taxonomy`

Every route exists in Arabic at the root and in English under `/en`.

## 8. MVP cut versus later

| Area | v1 (P0+P1) | Later |
| --- | --- | --- |
| Identity | email + password, verification, Google sign-in | other providers, 2FA |
| Profiles | handle, bio, skills, interests, links, collaboration status, projects | endorsements, CV import, badges |
| Projects | four kinds, draft/publish, full page, updates | analytics, versioning, embeds |
| Collaboration | opportunities with compensation, applications, accept/reject, members, collaboration listings | contracts, milestones, equity records |
| Discovery | filters, keyword search with Arabic normalisation, sort, people search | saved searches, recommendations, AI matching |
| Community | project updates only | posts, comments, likes, follows, feed |
| Trust | report, block, admin queue, rate limits | verification badges, automated abuse detection |
| Comms | in-app notifications, email verification, optional digest | in-app chat, video calls |
| Business | free | freemium, promoted projects, company pages |

## 9. Out of scope (binding until v1 ships)

Internal chat and direct messages · AI matching and recommendations · payments, escrow, invoicing ·
investment and funding marketplace · video calls · mobile apps · desktop app · public API ·
advanced analytics for owners · reviews and ratings · job board with salaries · services
marketplace · equity or legal contracts · verification badges · multi-tenant organisations ·
native notifications (push) · importing projects from GitHub automatically · algorithmic feed.

Each of these is a real product decision that someone will want in week two. The answer is the same
each time: after v1, in the spec, with a version bump.

## 10. Non-functional requirements

- **Languages**: Arabic default at `/`, English at `/en`, complete both ways. RTL is the base.
- **Content language**: each project body declares `ar`, `en` or `mixed`; the UI never machine-
  translates a project.
- **Performance**: LCP < 2.5s on a mid-range Android phone on 4G; public pages server-rendered and
  cacheable; a cold container start may add up to 3s on the first visit and the page must show a
  server-rendered skeleton, not a blank screen.
- **Accessibility**: WCAG 2.1 AA, full keyboard path through signup → publish → apply, visible
  focus, Arabic body text 16px minimum at 1.7 line height.
- **SEO**: every public project, profile and category page has a unique Arabic title, description,
  canonical URL and Open Graph image; a sitemap and `robots.txt` are generated.
- **Security**: all mutations authenticated and authorised server-side; ownership checked on every
  project and application route; CSRF protection on form posts; rate limits on signup, sign-in,
  applications, reports and uploads; uploads limited to 2 MB, `image/jpeg|png|webp`, re-encoded
  server-side; no secret in the client bundle.
- **Privacy**: minimum collection; account deletion unpublishes projects and anonymises
  applications; no third-party analytics beyond a privacy-respecting page counter, if any.
- **Reliability**: the free tier will sleep. Data must never depend on the container staying warm;
  all state lives in Neon.

## 11. Assumptions and dependencies

- GitHub account `abdelrhmansilem`, a Railway workspace and a Neon project are already available
  to the owner (stated). Repo will be `abdelrhmansilem/majma3`.
- Free plans are the budget: Railway $5 credit per month with services that sleep, Neon 100 CU-hours
  and 1 GB per month.
- The owner is the only moderator at launch and has limited hours during exam weeks.
- A transactional email provider on a free tier is required and not yet chosen.
- A domain is not yet chosen; the product name مَجمَع / `majma3` is fixed by the owner.
- The frontend design pass uses the Impeccable skill (`pbakaus/impeccable`) in the UI phase, after
  this document is approved.

## 12. Open questions: needs the owner

Each has my recommendation, so the answer can be "yes" or a correction. Nothing here is invented
into the spec above; the spec states what I assumed and each assumption is reversible.

1. **Type 5 "Collaboration" is a person, not a project.** Model it as a person-side listing shown
   on the same board? *Recommendation: yes.*
2. **Idea → Project conversion.** Convert in place, keeping the slug, followers and applications?
   *Recommendation: yes, in v1, one button on the owner's dashboard.*
3. **Startup vs Project boundary.** "Startup = paying customers, a registered company, or funding"?
   *Recommendation: yes, and the publish form asks it as a question, not a definition.*
4. **Who can join.** The document says "everyone", the scope says digital products. Everyone may
   join and read; only digital products may be listed in v1? *Recommendation: yes.*
5. **Identity.** Handle-first with an optional real name, or real name required? *Recommendation:
   handle-first. Students and bug hunters post under handles.*
6. **Must an owner answer every application?** *Recommendation: no, but an application expires
   after 14 days with a reminder at day 7, so nobody waits forever.*
7. **Do we need verification badges like NOUH's "شركة موثّقة" at launch?** *Recommendation: no.
   Email verification plus a report queue is enough for the first fifty projects.*
8. **Moderation capacity.** Are you the only moderator, and how many hours a week can you give it?
   *Recommendation: plan for two hours a week and build the admin screens in v1, not after.*
9. **Launch audience.** Egypt-first seeding with pan-Arab positioning, or pan-Arab from day one?
   *Recommendation: Egypt-first for the first fifty projects; the product stays pan-Arab.*
10. **Domain.** `majma3.com` availability is unverified (RDAP was rate-limited). Which domain do
    you want, and do you want me to check `.com`, `.app`, `.dev` and report? *Recommendation:
    `.com` if free, otherwise `majma3.app`.*
