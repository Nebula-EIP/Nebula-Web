# ADR 07 — API documentation: Swagger / OpenAPI

**Status:** Accepted

## Context

The backend exposes a REST API consumed by:
- The Nebula-Web frontend
- The Nebula desktop application
- Potentially third-party plugin authors

We need API documentation that:
- Stays in sync with the code
- Is interactive enough to use as a manual testing tool
- Can power code-generation for typed clients

## Decision

Use **OpenAPI** (the spec) via **`@nestjs/swagger`** (NestJS integration) with **Swagger UI** exposed at `/api/docs` in dev.

## What is it?

- **OpenAPI** — an industry-standard, machine-readable specification for REST APIs (JSON or YAML).
- **Swagger** — the original tooling brand around OpenAPI: Swagger UI, Swagger Editor, etc. The two terms are used interchangeably in practice.
- **Swagger UI** — a web page that renders an OpenAPI spec as interactive, browsable, *testable* documentation.

Conceptually: **Doxygen for HTTP routes.** The spec is generated from code annotations/decorators, and Swagger UI turns it into a docs site, automatically.

## Pros

- **Auto-generated and always up to date** — the code *is* the docs. Impossible to drift.
- **Interactive** — click "Try it out" on any endpoint, fill the body, hit Execute. Replaces Postman during development.
- **Enables typed client generation** — tools like `openapi-typescript-codegen`, `orval`, or `Hey API` can read `/api/docs-json` and produce a typed TypeScript client for the frontend.

  This is the cheapest workaround for not having a monorepo with shared types ([ADR 08](./08-repo-layout.md)). The OpenAPI spec becomes the contract between backend and frontend.

- **Free onboarding** for new contributors, designers, mobile devs, third-party integrators — one URL.
- **Powers contract testing and mock servers** if we ever need them.

## Cons

- **Decorators add noise** in controllers and DTOs (`@ApiTags`, `@ApiProperty`, `@ApiResponse`).
- **One more dependency** to update with the rest of the NestJS ecosystem.
- **Slightly larger backend bundle** (~1 MB) — irrelevant on a server.
- **Auto-generation has limits** — complex polymorphic responses sometimes need manual hints.

## What we set up

In `backend/src/main.ts`:

```ts
const swaggerConfig = new DocumentBuilder()
  .setTitle('Nebula Web API')
  .setDescription('Backend API for the Nebula plugin marketplace')
  .setVersion('0.1.0')
  .addBearerAuth()
  .build();
const document = SwaggerModule.createDocument(app, swaggerConfig);
SwaggerModule.setup('api/docs', app, document);
```

Once the backend is running, Swagger UI is at <http://localhost:3001/api/docs> and the raw spec at <http://localhost:3001/api/docs-json>.

## Production considerations

In production we'll typically:
- Disable `/api/docs` on the public internet **or** protect it behind auth, and
- Keep the JSON spec available for the frontend's typed-client generation pipeline.

This is a one-line toggle when the time comes.

## Alternatives considered

- **No API docs** — costs more time long-term than `@nestjs/swagger` does up front.
- **Hand-written Markdown docs** — guaranteed to drift the moment the second contributor joins.
- **GraphQL** instead of REST → introspection gives docs for free, but a much larger architectural choice. REST stays simpler for a marketplace.
- **tRPC** → no separate spec needed, but tightly couples client and server. Loses the "third-party clients" benefit.

## When we might revisit

- If a typed-client codegen step becomes flaky → add it to CI to catch breakage early.
- If we drop REST for GraphQL or tRPC → revisit entirely.
