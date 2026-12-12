# ADR 08 — Repository layout

**Status:** Accepted

## Context

Nebula-Web contains (at least) two distinct Node projects: the backend API and the frontend website. We needed to decide:

1. **Where do they live in the repo?**
2. **Are they coupled via a monorepo (shared `package.json` / workspaces) or fully independent?**
3. **What are they named?**

## Decision

- Apps live at the **repository root** — not inside a wrapper folder.
- They are **fully independent** — no `pnpm-workspace.yaml`, no shared root `package.json`.
- Names: **`backend/`** and **`frontend/`**.

Final layout:

```
Nebula-Web/
├── backend/             # NestJS API
│   ├── src/
│   ├── package.json
│   └── ...
├── frontend/            # Next.js website
│   ├── src/
│   ├── package.json
│   └── ...
├── docs/                # This folder — ADRs and architecture docs
├── docker-compose.yml   # Local Postgres + Adminer
├── .github/workflows/   # CI: lint + build + test per app
├── .gitignore
├── LICENSE
└── README.md
```

## Why apps at the root (not inside `src/`)

Earlier the apps lived under a top-level `src/` folder, producing awkward paths like `src/backend/src/main.ts` (the inner `src/` is a Node convention — NestJS and Next.js both put source code there).

Moving apps to the root:

- Removes the visually-noisy double `src/`.
- Matches what virtually every monorepo example uses (Turborepo, Nx, Vercel templates put apps at the top, often under `apps/`).
- Makes paths read naturally: `backend/src/main.ts`, `frontend/src/app/page.tsx`.

## Why fully independent (no workspaces)

### Pros

- **Simpler** — each app has its own install, lockfile, build, test commands. No workspace tooling to learn.
- **Independent versioning** — backend and frontend can pin different dependency versions without conflict.
- **Simpler CI** — each job `cd`s into its app and runs standard `npm` commands; no `--filter` flags.
- **Easy to extract later** — if the frontend ever becomes a separate repo, there's nothing to untangle.

### Cons

- **Type duplication** between backend DTOs and frontend types. Mitigated by [generating a typed client from OpenAPI](./07-api-docs.md).
- **No shared lint/format config** at install time. Mitigated by committing identical `eslint.config.mjs` and Prettier configs in each app.
- **Slightly more disk usage** than pnpm workspaces would give us.

### Why not a monorepo with pnpm workspaces?

The killer feature of workspaces is a `shared/` package that both apps import directly with full type safety. With independent projects, the same outcome is reached by:

1. **OpenAPI codegen** for API types (the most important sharing).
2. Duplicating tiny shared utilities until duplication actually hurts.

If duplication ever becomes painful, the migration to pnpm workspaces is mechanical — see [ADR 02](./02-package-manager.md).

## Why "backend" / "frontend"

Considered:

| Option                          | Verdict                                              |
| ------------------------------- | ---------------------------------------------------- |
| **`backend` / `frontend`**      | ✅ Chosen — universally understood, zero ambiguity   |
| `back` / `front`                | ❌ Looks abbreviated, slightly ambiguous             |
| `back-end` / `front-end`        | ❌ Hyphens are annoying in paths and shell commands  |
| `api` / `web`                   | ⚠️ Good, but the repo is already called `Nebula-Web` → `web` would be redundant |
| `server` / `client`             | ⚠️ "client" is ambiguous (HTTP client? desktop client?) |

`backend` / `frontend` is the safest "no one will ever ask about it" choice.

## Future-proofing

If we ever add a mobile app or a CLI:

- Likely rename `backend` → `api` (since it serves multiple clients) and group apps under `apps/`:
  ```
  apps/api/
  apps/web/
  apps/mobile/
  ```
- That's also the natural moment to introduce pnpm workspaces and a shared package.

This is a deliberate "do it when needed, not before" call.

## See also

- [ADR 02 — Package manager](./02-package-manager.md) — why workspaces aren't in play yet
- [ADR 07 — API docs](./07-api-docs.md) — how typed sharing works without a monorepo
