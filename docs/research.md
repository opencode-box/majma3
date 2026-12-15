# Research: competitive evidence, technical decisions, sources

Collected 2026-12-15 from the live sites. Every claim below is something I read on the site
that day, quoted or closely paraphrased, with the URL it came from. Where I could not verify
something, it says so instead of guessing.

## 1. The four competitors: as they actually are

### NOUH: https://nouh.app (Arabic: https://nouh.app/ar)

Self-description, Arabic homepage title: "نوح: حيث تلتقي المواهب بالفرص".

What the site does, in its own words:

- "اعرض فكرتك وتعرّف إلى من سيبنونها معك: شريك مؤسس، ومطورون، ومصممون، ومسوّقون، ومرشدون، ومستثمرون."
- Four steps: describe the project → "حدّد من تحتاج بالضبط … لكل فرصة عملها ووقتها ومقابلها" → review applicants, each with "نسبة التوافق" and the reasons behind it → "ينضم من تقبلهم إلى مساحة عمل الفريق مع المراحل والمهام والتحديثات."
- Roles people look for: co-founder, engineering, design, marketing, sales, product, mentor, advisor, investment, early customers.
- Three audiences: founders, professionals who want to join a project, and companies ("شركة موثّقة").
- Verification: email for everyone, optional verification for people and companies.
- Free, no card: "مجاني · دون بطاقة دفع".
- Also markets services ("Explore services").

**Verdict on the owner's note** ("NOUH: قريبة جدًا من فكرة ربط أصحاب المشاريع بالمطورين والمصممين والشركاء"):
correct, and understated. NOUH is not merely close, it is the same product thesis, already
shipped, already in Arabic, and it already contains two things Majma3's own document defers to
V2 and V3: fit-scored applicant review, and a team space with milestones, tasks and updates.
It is the direct competitor and the benchmark, not an adjacent platform.

Two things NOUH does not appear to do (not observed on the pages read): open source contribution
as a first-class object with repository and licence, and idea-stage feedback as its own loop.
Treat those as the space Majma3 has, and re-check before launch, absence on a landing page is
not absence from a product.

### Axonode: https://www.axonode.org

Self-description: "a community that brings together like-minded developers, designers, and
creators around projects. Share your idea, form your team, build together." Its about section:
"a project and networking platform that makes it easier for people to turn their ideas into
projects and connect those projects with the right people … transform networking from simply
adding people into a natural process built around shared ideas, projects, and creation."

**Verdict on the owner's note** ("تركيزها على تكوين الفرق والتعاون في المشاريع"): roughly right,
but it misses the important part, Axonode's stated thesis is the same "project-centred
networking" thesis Majma3 claims as its differentiator. What differs is language and region:
the site is English-only, and the team named on it (Yaser Durubi, Bersis Sevimli, Kaan Uygun)
looks Turkish rather than Arab. The projects page returned no readable content to a plain
fetch (client-rendered), so I could not judge its activity or size. Do not assume it is empty.

### Showwcase: https://www.showwcase.com

Self-description: "Connect with Developers and get Hired … where developers hang out and find
new opportunities." Its own framing of the gap: "Developers do so much more than a full-time
role yet most platforms are available only for full-time roles", contributing to open source,
developer advocacy, co-founding a startup. Product: a portfolio on a custom domain, communities
with moderation and roles, threads and "shows", a Circle of past collaborators, and "Elite
Collective", a vetted tier that opens curated full-time jobs.

**Verdict on the owner's note** ("مجتمع للمطورين وعرض الأعمال والتواصل والفرص"): accurate. It is
developer-only, English, jobs-first, and its money comes from talent and jobs, not from
collaboration. It competes for the developer's attention, not for the Arabic project board.

### Engage Egypt: https://egyptengage.com

Self-description: "Meet the right people, find work, grow your business, get things done … Do it
yourself, or send your AI agent."

Four public pages, no account needed: Services ("Find a freelancer or a company"), People
("Founders, freelancers, people hiring, investors and builders"), Startups ("Startups, the stage
they are at, and the co-founders, employees and freelancers they are looking for"), and Requests
("Jobs and projects posted by members"). Plus a board/feed, startup pages with open roles
("Nile Robotics … Early stage … 5 open roles"), priced freelance services ("From 90,000 EGP"),
business services, and an MCP endpoint at `/mcp` so a member's AI agent can act on the platform.

**Verdict on the owner's note** ("تجمع الشركات والأشخاص والخدمات والطلبات"): correct but
incomplete, and the missing part is the part that overlaps Majma3. Engage Egypt already has
startup pages with co-founder and hire roles, and it is the only one of the four that already
lets an outside agent act for a member. It is Egypt-scoped and commerce-heavy (services, jobs,
prices), and it has no open source object and no idea object.

## 2. What that means for positioning

The owner's stated differentiator, "the project is the centre, not the person", is a good
design principle and **not** a differentiator. NOUH sells exactly that in Arabic, Axonode sells
it in English, Engage Egypt does the startup-with-roles part, and the owner's own document
already lists project pages, opportunities and applications as the MVP. Claiming it in a pitch
would be corrected by anyone who opens nouh.app for thirty seconds.

Four claims that survive the comparison:

1. **Open source as a first-class object.** Repository URL, licence, and needs expressed at
   issue level ("this repo needs a maintainer for the docs, three good-first-issues, a reviewer
   for PRs"). None of the four treats contribution as a core object.
2. **Collaboration that is not a job.** NOUH is explicit that applicants "know the pay upfront";
   Engage Egypt is services and jobs with prices. Majma3 treats unpaid, equity and open source
   collaboration as normal, with paid as one option among four, stated honestly. That is the
   student, the open source contributor and the pre-revenue co-founder, a real audience the
   other four underserve.
3. **Public, indexable Arabic project pages.** Pages that answer Arabic searches ("مشروع مفتوح
   المصدر محتاج مساهمين", "أبحث عن مطور لمشروعي"). Engage Egypt has public pages; NOUH's
   public/private boundary was not verified. This is a distribution strategy, not a feature.
4. **An idea is a thing you can criticise before it becomes a team.** Idea pages collect
   feedback and a first collaborator; the others jump straight to hiring.

None of the four is a moat. All four are one design refresh away from each other. The only
defensible asset is the first fifty real projects and the habit of the people who post them, and
that is built by hand, in one community, before it is built by features. Say this out loud in
any pitch.

## 3. Technical decisions: with the reason and the alternative

| Decision | Choice | Why | Rejected alternative |
| --- | --- | --- | --- |
| Language/runtime | TypeScript, one Next.js app | One deployable serves pages and JSON. Free Railway allows 3 services and each one sleeps separately; two services means two cold starts on every first visit | Python + FastAPI (two services, two cold starts, no shared types); Django (heavier on 0.5 GB) |
| Rendering | Next.js App Router, server components for public pages | Public project pages must be crawlable and fast on a 0.5 GB container | SPA (bad for Arabic SEO, the one distribution advantage) |
| ORM | Drizzle + `@neondatabase/serverless` | No engine binary, low cold-start cost, SQL-shaped migrations | Prisma (query engine eats RAM on a 0.5 GB box) |
| Database | Neon Postgres | Already provisioned; 1 GB storage, 100 CU-hrs/month, scale-to-zero | Supabase (owner's document assumed it, but the accounts are Railway + Neon) |
| Auth | Neon Managed Better Auth | Managed REST service, users and sessions inside the same database, branches with it, no auth server to run | Rolling own auth (weeks of work); NextAuth (still needs our own session tables) |
| Files | Neon Object Storage, presigned uploads | S3 API, 5 GB on free, branches with the database | Railway bucket (10 GB, second vendor surface); S3/R2 (extra account) |
| Search | Postgres FTS with an Arabic normalisation function + `pg_trgm` | No external search service, no extra cost; handles hamza/taa-marbuta variants | Meilisearch/Typesense (another service that sleeps) |
| Email | Transactional provider free tier (Brevo or Resend) | Verification and notification mail; needs a verified sender domain | Sending from the app (deliverability) |
| Scheduled work | GitHub Actions cron calling a guarded internal endpoint | No always-on worker, which the free credit cannot afford | Railway cron service (counts as a service); setInterval in the app |
| Design layer | **Impeccable** (`pbakaus/impeccable`, Paul Bakaus's frontend design skill) | Applied to the frontend phase after spec approval; it turns UI work into a design-led pass (layout, hierarchy, typography, states) instead of assembling components, which is what an Arabic RTL interface needs to not look like a translated template | Ad-hoc component assembly |
| Tests | Vitest + Playwright on the core loop | The loop is the product; a broken apply/accept path is a broken launch | Manual testing only |

## 4. Free-tier facts as of 2026-12-15

- **Railway Free**: $0/month, $5 of usage credit per cycle (does not roll over), 1 project with
  up to 3 services at 1 vCPU / 0.5 GB each, one 0.5 GB volume, one 10 GB bucket, no credit card.
  Services are serverless: they sleep after 5–10 minutes without outbound traffic and wake on
  the next request. When the $5 is spent, services stop until the next cycle; volumes and
  buckets keep their files. $5 is roughly one 0.5 GB service running around the clock.
  (https://docs.railway.com/pricing/free-plan, https://railway.com/pricing)
- **Neon Free**: $0, 100 projects, 100 CU-hours per project per month, 1 GB storage per project,
  5 GB egress, sizes up to 2 CU (8 GB RAM), plus Managed Better Auth, 5 GB object storage,
  Functions and a Realtime beta. (https://neon.com/pricing)
- **Neon Managed Better Auth**: managed REST auth service; users, sessions and config live in
  the `neon_auth` schema of your database; branches with the database; client and server SDKs;
  per-branch configuration. Documented caveat: "Anyone can sign up for your application by
  default. Support for restricted signups is coming soon", so email verification must be on,
  and the app needs its own rate limits and abuse controls.
  (https://neon.com/docs/auth/about, https://neon.com/docs/auth/authentication-flow)
- **Neon Object Storage**: S3-style API with buckets, presigned URLs, per-branch isolation.
  (https://neon.com/docs/storage/overview)

Two things to confirm in Phase 0 rather than assume, because they change the plan if wrong:
who sends the verification email under Managed Better Auth (its own sender or our provider), and
whether `pg_trgm` is available on the free Neon plan.

## 5. Domain

`majma3.com` was not verified. Public RDAP lookups were rate-limited from this machine, so the
answer is unknown, not "available". Check `.com`, `.app`, `.dev` before choosing a name for the
repo and the deploy; the repo name `majma3` is free regardless of the domain.
