# ADR 03 — ORM: Prisma

**Status:** Accepted

## Context

The backend needs to talk to PostgreSQL. Writing raw SQL everywhere is error-prone and untyped; an **ORM** (Object-Relational Mapper) sits between application code and the database, producing typed objects and (usually) handling migrations.

## Options considered

| ORM         | Style                          | Notes                                       |
| ----------- | ------------------------------ | ------------------------------------------- |
| **Prisma**  | Schema-first DSL → typed client | Modern, best types, great tooling          |
| TypeORM     | Decorator-based, class = entity | "NestJS-native" feel, weaker types         |
| Drizzle     | SQL-like query builder in TS    | Fastest, smallest, younger                 |
| Sequelize   | Active Record, JS-first        | Mature but TS support is bolted on         |
| Kysely      | Pure typed query builder       | Lightweight, no migrations included        |

## Decision

**Prisma 6.**

## Pros

- **Best TypeScript types in the Node ORM space.** Query results are typed exactly to the shape you queried (`include`, `select`, relations) — the compiler knows what was loaded.
- **Schema in one place** (`prisma/schema.prisma`) — the entire data model is readable in a single file.
- **Painless migrations**: `npx prisma migrate dev --name <name>` diffs the schema, generates SQL, applies it, and regenerates the client — one command.
- **Prisma Studio** — free local GUI to browse and edit the DB (`npx prisma studio`).
- **Excellent docs and error messages** — gentle learning curve.
- **Active development** by a funded company, predictable release cadence.

## Cons

- **Custom DSL for the schema** (not pure TypeScript or SQL). Small to learn, but it is one more thing.
- **Code generation step** — `prisma generate` must be run after every install or schema change.
- **Slower than raw SQL / Drizzle** for very high-throughput queries. Negligible for typical web app workloads.
- **Owns the schema** — integrating with an existing, hand-managed DB is less smooth than a query builder.
- **Bigger bundle / cold-start** than Drizzle or Kysely (mostly matters in serverless).

## Why not TypeORM?

The "TypeORM was made for NestJS" claim is a common myth — both happened to launch around the same time and both use decorators, but they're independent projects. NestJS has equally official support for Prisma today, and the NestJS author has publicly recommended it.

Concrete reasons we passed:

- **Weaker types**. `relations: ["plugins"]` is a string, not a type — at runtime, accessing `.plugins` on a User where you didn't load relations is `undefined` even though TS thinks it exists.
- **Clunkier migrations** — often need to hand-edit generated files; the `synchronize: true` dev shortcut is a footgun.
- **Maintenance has been erratic** — long quiet periods followed by bursts.
- **More verbose** model definitions (decorators + columns + relations everywhere) than Prisma's declarative schema.

## Why not Drizzle?

Excellent project. We considered it. It loses on:

- **Younger** (released 2022) → fewer battle-tested production stories.
- **Migrations are less polished** than Prisma's.
- **More verbose** for relation-heavy queries (a marketplace has many).
- **Smaller ecosystem** of tutorials and recipes.

Drizzle would be the right call if we deployed to **edge runtimes** (Cloudflare Workers, Vercel Edge) where Prisma's bundle size and engine cold-starts matter. We don't — Nebula-Web runs on a normal Node server.

## Why not Sequelize?

Sequelize is **15+ years old** and ubiquitous in tutorials. It's a real, capable ORM. But it was designed for **JavaScript first** — its TypeScript support is added on top, requires `sequelize-typescript`, and types leak as `any` in places. Its migration tooling is manual and its query DSL (`Op.and`, `Op.like`, …) is harder to read than Prisma's.

Great to have learned (concepts transfer). Not the right pick for a new TypeScript project in 2026.

## Why not Kysely?

Kysely is a **typed query builder**, not a full ORM. You get excellent types on top of SQL you write yourself, but:
- No migrations baked in
- No automatic relation loading
- More boilerplate for every CRUD-heavy resource

Better fit for a small or SQL-heavy project than a marketplace with many evolving resources.

## When we might revisit

- We hit ORM performance limits → drop to `prisma.$queryRaw` for hotspots, or evaluate Drizzle.
- We move to an edge runtime → reconsider Drizzle for bundle size.
- We integrate with a legacy, externally-managed DB → reconsider a query builder.

## Notes

- Prisma **7** released recently with breaking changes (datasource config moved out of the schema, new client constructor model). The ecosystem (tutorials, Stack Overflow, NestJS recipes) is still catching up. We pinned **Prisma 6** for ecosystem stability while learning. Revisit in ~6 months.
