# ADR 01 — Overall stack: NestJS + Next.js + PostgreSQL

**Status:** Accepted

## Context

Nebula-Web is the marketplace and public website that accompanies the **Nebula** desktop application (a node-based editor written in C++). It needs to:

- Host public, SEO-indexable plugin pages
- Provide a typed REST API for the desktop client and the website
- Support authentication, file uploads (plugins), payments, and reviews later
- Be maintainable by a small team over multiple years

A first round of POCs was built in [POC-Web](https://github.com/Nebula-EIP/POC-Web) comparing three stacks. This ADR formalises the choice.

## Options considered

### A — NestJS (backend) + Next.js (frontend) — **chosen**

End-to-end TypeScript, opinionated backend framework with modules / DI / decorators, modern React framework with SSR.

### B — Express.js + React SPA

Smallest, most flexible JS option. Fastest to a working hello world.

### C — FastAPI (Python) + Next.js

Backend in Python with auto-generated OpenAPI docs, async by default. Frontend stays in React/Next.js.

## Decision

**NestJS + Next.js + PostgreSQL.**

## Pros

- **End-to-end TypeScript** — same language and tooling on both sides; types can be shared (today via OpenAPI codegen, later via a `shared/` package if needed).
- **NestJS structure pays off long-term** — modules, dependency injection, guards, validation pipes, and decorators give every contributor the same mental model. Less "creative" structure to maintain.
- **Next.js SSR/SSG** — marketplace plugin pages need to be indexable by Google. A plain React SPA (option B) was a non-starter for that reason alone.
- **Built-in OpenAPI** via `@nestjs/swagger`. Auto-documented API for free.
- **Healthy ecosystems** — both projects are funded, well-maintained, and have first-class integrations (Prisma, Passport, Stripe, Multer, Tailwind, shadcn/ui, etc.).
- **Hiring / onboarding** — TypeScript + React + Node is the most common skillset in the web ecosystem.

## Cons

- **More boilerplate than Express** — NestJS asks you to write `module + controller + service + dto` per resource. That structure is the price for clarity at scale.
- **Higher learning curve than Express** — decorators, DI, modules. Roughly a week to be comfortable.
- **Slightly slower to MVP** than Express (option B) or FastAPI (option C). Compensated quickly afterwards.

## Why not the alternatives

### Why not Express + React SPA (B)?

- No SSR by default → bad for marketplace SEO
- Express provides zero structure → every project reinvents folders, validation, auth glue
- TypeScript support is bolted on, not central
- Great for prototypes; weak for products meant to live for years

### Why not FastAPI + Next.js (C)?

- Splits the codebase into two languages (Python ↔ TypeScript)
- Type-sharing between backend and frontend becomes harder (DTOs duplicated)
- Excellent choice **if** AI/ML features were planned soon — none are on the roadmap right now
- Smaller ecosystem than Node for typical marketplace concerns (payments, file uploads, email, queues)

## When we might revisit

- If we add a heavy AI/ML pipeline → consider a small Python sidecar service (keep NestJS as the API gateway)
- If the project shrinks back to "tiny tool, one dev, no SEO needed" → Express + React would be fine
- If team composition shifts strongly toward Python → reconsider FastAPI

## See also

- [POC-Web/COMPARISON.md](https://github.com/Nebula-EIP/POC-Web/blob/main/COMPARISON.md) — full 3-stack comparison from the POC phase
