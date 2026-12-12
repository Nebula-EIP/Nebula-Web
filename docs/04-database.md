# ADR 04 — Database: PostgreSQL, run in Docker

**Status:** Accepted

## Context

The marketplace needs a relational database for users, plugins, versions, dependencies, reviews, etc. We also need a way to run that database locally on every developer's machine without polluting their system.

Two decisions in one:
1. **Which database engine?**
2. **How is it run locally?**

## Decision

1. **PostgreSQL 16** (Alpine variant for image size).
2. **Run locally via `docker compose up -d`** — never installed natively on dev machines.

## Why PostgreSQL?

Not really debated:
- Open source, mature, no vendor lock-in
- Best-in-class features (JSON, arrays, full-text search, CTEs, indexes for nearly everything)
- Excellent first-class support in Prisma, in every hosting provider, in every tutorial
- Already used in the POC phase
- Free managed offerings (Neon, Supabase, Fly Postgres, Railway) for production later

Alternatives briefly considered:
- **MySQL / MariaDB** — fine, but Postgres wins on feature richness
- **SQLite** — great for prototypes / embedded; can't handle multi-user marketplace concurrency
- **MongoDB** — wrong shape for marketplace data, which is strongly relational

## Why Docker (not a native install)?

### Pros

- **Reproducible** — every developer (and CI) gets the exact same Postgres version and config, byte-for-byte.
- **Isolated** — different projects can run different Postgres versions side-by-side with zero conflict.
- **Disposable** — `docker compose down -v` nukes the DB; `up -d` rebuilds it in seconds.
- **Onboarding in one command** — no platform-specific install steps, no `pg_hba.conf` debugging.
- **Easy to add more services** — Redis, MinIO, a mail catcher, etc. become one-line additions to the same `docker-compose.yml`.
- **CI parity** — GitHub Actions can spin up the same `postgres:16-alpine` image.

### Cons

- **Requires Docker installed** (already a given on most dev machines).
- **Small daemon overhead** — negligible on Linux, more noticeable on macOS/Windows (Docker Desktop runs a VM).
- **Slight I/O hit on non-Linux hosts** (~10–20% slower than native). Not noticeable for dev.
- **Easy to nuke data by accident** — `docker compose down -v` (`-v` for volumes) deletes everything. Fine for dev DBs, never used in prod.

## What's in `docker-compose.yml`

- A **postgres** service (image `postgres:16-alpine`) on port `5432`, with a named volume `postgres_data` for persistence and a `pg_isready` healthcheck.
- An **adminer** service on port `8080` — small web UI for browsing the DB, replaces the need for a heavy DB client.

Credentials are intentionally trivial (`nebula` / `nebula`) — this stack is **dev-only** and never deployed.

## Production

Postgres in production is **not** run via raw Docker on a server we manage. Stateful services in containers (backups, replication, failover) are a hard problem better delegated to a managed provider:

- **Neon** — generous free tier, branching, serverless-friendly
- **Supabase** — Postgres + auth + storage if we ever want it bundled
- **Fly Postgres / Railway / Render** — paired with where we host the apps
- **AWS RDS / Google Cloud SQL** — when we scale beyond hobby tier

The dev `docker-compose.yml` exists only to mimic the production schema and shape locally — it doesn't define how we deploy.

## When we might revisit

- We need a feature Postgres doesn't have well (very rare) → consider a specialist DB alongside.
- A teammate joins on a constrained machine where Docker is a problem → fall back to a native install but document both.

## See also

- [ADR 05 — App containers (dev vs prod)](./05-app-containers.md) — why the *apps* are not in Docker for dev
