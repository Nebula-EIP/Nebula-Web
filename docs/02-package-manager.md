# ADR 02 — Package manager: npm

**Status:** Accepted

## Context

Every Node project needs a package manager. The default is **npm** (ships with Node), but two strong alternatives exist: **pnpm** and **yarn**.

We needed to pick one before scaffolding the backend and frontend.

## Options considered

| Option   | Notes                                                    |
| -------- | -------------------------------------------------------- |
| **npm**  | Default with Node, universal compatibility               |
| **pnpm** | Faster, disk-efficient, strict, monorepo-friendly        |
| **yarn** | Original "fast npm alternative" — less momentum in 2026  |

## Decision

**npm.**

## Pros

- **Zero install friction** — ships with Node, nothing to bootstrap.
- **Universal compatibility** — every tutorial, every blog post, every CI provider assumes `npm`.
- **No new vocabulary to learn** while picking up NestJS / Next.js / Prisma at the same time.
- **No mixed-package-manager confusion** in CI or with future contributors.

## Cons

- **Slower installs** than pnpm (re-downloads packages instead of linking from a global store).
- **Higher disk usage** — each project gets its own full copy of `node_modules`.
- **Allows "phantom dependencies"** — code can import packages that weren't declared, breaking later when transitive deps change.
- **Less ergonomic for monorepos** than pnpm workspaces.

## Why not pnpm?

pnpm's killer features are:
1. A **global content-addressable store** with hard links into each project's `node_modules` → huge disk + speed wins.
2. **Strict isolation** that catches phantom-dependency bugs at install time.
3. **First-class monorepo support** (`pnpm-workspace.yaml`).

Two of those three only matter if you have a monorepo or many projects. Since we picked **two independent projects** in [ADR 08](./08-repo-layout.md), pnpm's biggest advantage doesn't apply yet.

The remaining wins (a bit faster, a bit less disk) didn't justify adding new tooling on top of all the other new tooling on this project.

## Why not yarn?

Yarn is a fine tool but in 2026 its community momentum is smaller than pnpm's, its v4 "Plug'n'Play" mode adds learning overhead, and it offers no clear advantage over npm or pnpm. Picking it would be a stylistic choice rather than a technical one.

## When we might revisit

- We add a third sub-project that genuinely shares code (e.g. a `shared/` types package) → switch to **pnpm workspaces**.
- Disk space becomes painful across many side projects → **pnpm** for the disk store benefit alone.
- The team grows and CI install time becomes a real bottleneck → **pnpm**.

The migration cost is minimal: `rm -rf node_modules package-lock.json && pnpm install`.

## Notes on CI

CI uses `npm ci` (clean install from `package-lock.json`). This requires the lockfile to be **committed** — make sure it isn't accidentally added to `.gitignore`.
