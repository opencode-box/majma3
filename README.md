# مَجمَع (Majma3)

An Arabic-first community where the project is the unit: projects, ideas, open source repos,
startups, and people offering to collaborate.

Spec-driven: `constitution.md` → `spec.md` → `plan.md` → `tasks.md` → code.

## Stack

Next.js 15 (App Router, server-rendered) · TypeScript · Tailwind v4 · Postgres (Neon) via `pg` ·
self-hosted IBM Plex Sans Arabic · server actions for mutations · one Docker image on Railway.

## Local

```bash
npm install
export DATABASE_URL=postgres://...
psql "$DATABASE_URL" -f db/schema.sql
psql "$DATABASE_URL" -f db/seed.sql
npm run dev
```

## Deploy

One Railway service built from the `Dockerfile`; `DATABASE_URL` and `NEXT_PUBLIC_SITE_URL` are the
only required environment variables. `GET /healthz` returns `{status:"ok",db:"ok"}`.

## Design

`DESIGN.md` is the design system; screens are built against it. RTL is the base direction and every
layout uses logical properties.
