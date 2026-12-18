# Nebula-Web - Documentation

This folder gathers the architecture and stack decisions made for **Nebula-Web**.

Each document follows a lightweight **ADR** (Architecture Decision Record) format:

- **Context** - what problem we were solving
- **Options considered** - the alternatives we looked at
- **Decision** - what we picked
- **Pros / Cons** - honest trade-offs
- **Status** - accepted / superseded

## Product Roadmap

- [**ROADMAP.md**](./ROADMAP.md) - Full weekly planning and issue backlog (`NEB-104` to `NEB-139` in Linear), aligned with 3-week mentor syncs and 6-week Epitech follow-ups.

## Architecture Decision Records (ADRs)

| #   | Decision                                                   | Status   |
| --- | ---------------------------------------------------------- | -------- |
| 01  | [Overall stack: NestJS + Next.js](./01-stack.md)           | Accepted |
| 02  | [Package manager: npm](./02-package-manager.md)            | Accepted |
| 03  | [ORM: Prisma](./03-orm.md)                                 | Accepted |
| 04  | [Database: PostgreSQL in Docker](./04-database.md)         | Accepted |
| 05  | [App containers (dev vs prod)](./05-app-containers.md)     | Accepted |
| 06  | [Styling: Tailwind CSS](./06-styling.md)                   | Accepted |
| 07  | [API documentation: Swagger / OpenAPI](./07-api-docs.md)   | Accepted |
| 08  | [Repository layout](./08-repo-layout.md)                   | Accepted |

## How to read this

These documents are written for someone (future you, a new contributor, a reviewer) who wants to understand **why** the project looks the way it does - not just what it does. They are intentionally honest about the downsides of each choice.

If a decision is ever revisited, **don't delete the old document** - mark it `Superseded by ADR-XX` and add the new one. The history is the point.
