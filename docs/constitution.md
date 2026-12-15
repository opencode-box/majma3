# Constitution: مَجمَع (Majma3)

Version 1.0.0 · Ratified: pending owner approval · Last amended: ,

This document is the highest authority in the project. The spec, the plan and the tasks are
subordinate to it. When two rules conflict, the earlier article wins and the conflict is
reported, not silently resolved.

## Preamble

Majma3 is an Arabic-first community for people who build things. Its subject is the work: a
project page, an open source repository, an idea that needs a first collaborator, a small
company that needs a partner. A person is interesting on Majma3 because of what they are
building or what they can build, not because of how they present themselves.

## Article I: Arabic first, not Arabic only

1.1 Arabic is the default locale at `/`. English lives at `/en`. Both are complete; neither is
a fallback stub.
1.2 Right-to-left is the base direction of every layout. Left-to-right is the override. No
screen may be designed LTR-first and mirrored afterwards.
1.3 The interface is translated; the content is not. A project body carries the language its
author wrote it in (`ar`, `en`, `mixed`). Nobody is forced to translate their own project.
1.4 Arabic search must survive spelling variation: hamza forms (أ إ آ ا), taa marbuta (ة ه),
alef maqsura (ى ي), and optional diacritics. A search for "مشروع" finds "مشروعات".

## Article II: The project is the unit

2.1 Every path through the product leads to a project page or to an explicit person listing.
There are no free-floating posts in v1.
2.2 A profile is evidence of work, not a résumé of claims. A profile shows projects, roles
held in projects, and skills; it does not lead with self-description.
2.3 Discovery ranks by recency and activity, never by who paid.

## Article III: Honest listings

3.1 Nobody publishes a project they do not own or have written permission to represent.
3.2 Every opportunity states its compensation type in a required field: unpaid, equity, paid,
or open to discussion. Volunteer work is never dressed as a job, and a job is never dressed
as volunteering.
3.3 A listing that misrepresents its compensation, its stage, or its ownership is removed, not
edited.

## Article IV: Free to collaborate

4.1 Discovery, publishing, applying and accepting are free in v1. No paywall touches the core
loop.
4.2 No paid placement, no promoted listings, no ranking for sale.

## Article V: Spec-driven delivery

5.1 No code without a line in the spec. Order of authority: constitution → spec → plan →
tasks → code.
5.2 Ambiguity is written down as an open question with a recommendation. It is never invented
away.
5.3 Every user story carries acceptance criteria that a person can test by clicking.

## Article VI: One working loop before many features

6.1 v1 proves a single loop: publish → discover → apply → accept → become a team.
6.2 The out-of-scope list in the spec is binding until v1 ships. Adding to it requires a spec
version bump.

## Article VII: Moderation from day one

7.1 Report, block and admin takedown ship with the first public release, not after it.
7.2 No new user-generated content is publicly visible before it can be reported.
7.3 One person is the moderator at launch. Every tool the moderator needs is a screen in the
product, not a SQL console.

## Article VIII: Data respect

8.1 Collect the minimum: an email, a handle, and what the person chooses to publish.
8.2 Account deletion removes the profile, unpublishes their projects, and anonymises their
applications; moderation records are kept with no personal detail.
8.3 No third-party tracking pixels, no advertising SDKs in v1.

## Article IX: Operational reality

9.1 One deployable service, on free tiers, at zero monthly cost at launch.
9.2 A cold start of a few seconds is acceptable. A broken core loop is not.
9.3 Every destructive migration is preceded by a Neon branch snapshot.
9.4 No background worker that runs continuously. Scheduled work is a cron job that finishes.

## Article X: Readable and fast

10.1 WCAG 2.1 AA. Everything reachable by keyboard. Arabic body text at 16px minimum with
line height of at least 1.7.
10.2 Largest Contentful Paint under 2.5s on a mid-range Android phone on 4G. Public pages are
server-rendered, not client-rendered.
10.3 Every public project page has an Arabic title, description and Open Graph image.

## Governance

Amendments are written proposals with a version bump and a one-line reason. The owner approves
them. Until then, this version stands.
