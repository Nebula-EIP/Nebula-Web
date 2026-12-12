# ADR 05 — App containers: yes for prod, no for local dev

**Status:** Accepted

## Context

Postgres runs in Docker locally ([ADR 04](./04-database.md)). The natural next question is: **should the backend and frontend run in Docker too?**

This is two separate questions:

| Context     | What it means                                              |
| ----------- | ---------------------------------------------------------- |
| **Local dev** | Run `npm run dev` *inside* a container while you code     |
| **Production** | Build an image, deploy it as a container to some host    |

## Decision

- **Local dev:** apps run **natively** (`npm run start:dev`, `npm run dev`). Only the DB is in Docker.
- **Production:** apps will be deployed as Docker images (or via Vercel for the frontend, which is similar conceptually). Dockerfiles will be added when the first deploy target is chosen — not before.

## Why apps stay native in dev

### Pros of native dev

- **Hot reload is instant** — no host-↔-container filesystem watching overhead.
- **IDE integration just works** — TypeScript language server, ESLint, Prettier, debugger all reach `node_modules` directly.
- **Debugging is trivial** — attach a debugger, hit a breakpoint. No remote-debug port forwarding.
- **Fast iteration** — `npm install` takes 5 s, not 5 s + Docker layer cache invalidation.
- **Less ceremony** — no `volumes:` mounts, no `node_modules` exclusion tricks, no Dockerfile to rebuild on tooling changes.

### Why "Dockerize for dev = matches prod" is a half-truth

Even with apps in containers, the **editor**, **shell**, **Git**, **npm cache**, and **Node version** still run natively. You end up with a partially-containerised setup that has all the friction and only some of the benefits.

### When dev containers would make sense

- Team uses wildly different OSes and onboarding keeps breaking
- Backend has painful native dependencies (e.g. `node-canvas` needing Cairo)
- Using VS Code Dev Containers as a coherent workflow
- Constant onboarding (consultancy, bootcamp)

None apply to Nebula-Web today.

## Why apps go in Docker for prod

- **Reproducible deployments** — the image that passed CI is exactly what runs in prod.
- **Easy rollbacks** — re-deploy the previous image tag, byte-for-byte.
- **Self-contained** — bundles Node version, OS libs, app code in one artefact.
- **Standard deploy target** — Fly.io, Railway, Render, Cloud Run, ECS, Kubernetes all speak Docker.
- **Horizontal scaling** — run more instances of the same image when load grows.

## Why not now

Writing prod Dockerfiles before knowing the deploy target means:
- They're untested (no prod to deploy to)
- They drift from reality before being used
- They add cognitive load for no payoff

We'll add `Dockerfile`s the day the first deploy target is decided. The shape will look roughly like:

```dockerfile
# Multi-stage: build with dev deps, ship a slim runtime
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY package*.json ./
EXPOSE 3001
CMD ["node", "dist/main.js"]
```

## Production database

For completeness: **the production DB is not run in Docker by us either.** It will be a managed Postgres (Neon, Supabase, Fly Postgres, etc.). See [ADR 04](./04-database.md).

## When we might revisit

- First deploy target picked → add Dockerfiles
- Team grows beyond 2 people on different OSes → reconsider Dev Containers
- Backend gains hard-to-install native deps → reconsider Dev Containers
