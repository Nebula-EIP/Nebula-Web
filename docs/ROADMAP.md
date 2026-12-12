# Nebula-Web — Product Roadmap & Issue Backlog

> **Living Document** — This file tracks the full feature backlog and weekly execution plan for **Nebula-Web**.
> - **Default pace:** 2 issues (= 2 Pull Requests into `dev`) per week. If velocity needs to increase ahead of a milestone, pull 3 issues/week from the queue.
> - **Checkpoints:** Mentor sync every **3 weeks** (6 issues) • Epitech follow-up every **6 weeks** (12 issues).
> - **Scope rule:** All issues are calibrated to roughly the same small-to-medium size (1 focused PR). Almost every week pairs one backend/infra issue with one visual frontend issue so there is always something demonstrable in weekly team meetings.

---

## Foundations Already Completed (`dev`)

- [x] Monorepo setup (`frontend/` Next.js 16 + `backend/` NestJS 11 + PostgreSQL Docker Compose + 8 ADRs)
- [x] Core nodal UI design system (19 reusable primitives, `SpatialCanvas`, `/components` showcase)
- [x] Public landing page v1 (`Hero`, `ProductFlow`, `Ecosystem`, `SiteHeader`, `SiteFooter`)
- [x] Credential authentication (`sign-up`, `sign-in`, `sign-out`, `/auth/me` with Argon2 & HTTP-only JWT cookie)
- [x] Google & GitHub OAuth2 authentication flows with CSRF state validation
- [x] Spatial `/sign-in`, `/sign-up`, and `/forgot-password` (UI shell) pages

---

## Summary Timeline (at 2 issues / week)

| Phase | Weeks | Issues | Target Checkpoint | Focus |
| :--- | :---: | :---: | :--- | :--- |
| **Phase 1 — CI, API Docs & Complete User Account** | W1 – W3 | `WEB-01` → `WEB-06` | **Mentor Follow-up #1** (End of W3) | Green CI, Swagger, Password Reset, User Profile & Account Settings, Global Nav |
| **Phase 2 — Pillar 1: Showcase & Desktop Downloads** | W4 – W6 | `WEB-07` → `WEB-12` | **Mentor Follow-up #2 & Epitech Follow-up #1** (End of W6) | Desktop Releases API, OS-aware `/download` page, Changelog, Rich Landing v2 & Docs/FAQ |
| **Phase 3 — Pillar 2: Free Plugin Marketplace (Part 1: Read & Discover)** | W7 – W9 | `WEB-13` → `WEB-18` | **Mentor Follow-up #3** (End of W9) | Plugin DB Schema, Catalog & Search API, `/marketplace` Browse UI, `/marketplace/[slug]` Detail UI |
| **Phase 4 — Pillar 2: Free Plugin Marketplace (Part 2: Publish, Desktop Sync & Reviews)** | W10 – W12 | `WEB-19` → `WEB-24` | **Mentor Follow-up #4 & Epitech Follow-up #2** (End of W12) | Binary Upload & Storage, Creator Publish Studio, Creator Dashboard, Ratings/Reviews & Desktop App API |
| **Phase 5 — Pillar 3: Community Forum** | W13 – W15 | `WEB-25` → `WEB-30` | **Mentor Follow-up #5** (End of W15) | Forum DB Schema, Threads & Replies API, `/forum` Hub, Thread Discussion UI, Votes/Solved & Plugin Links |
| **Phase 6 — Moderation, Production Deployment & Optional Monetization** | W16 – W18 | `WEB-31` → `WEB-36` | **Mentor Follow-up #6 & Epitech Follow-up #3** (End of W18) | Admin Moderation, Production Docker & Deployment, SEO/Rate-Limiting, Optional Stripe Paid Plugins |

---

## Detailed Weekly Plan & Issue Backlog

### Phase 1 — CI, API Docs & Complete User Account (Weeks 1–3)

#### Week 1 — Tooling & API Contract
- [ ] **`WEB-01` — Fix GitHub Actions CI pipeline & E2E PostgreSQL service**
  - **Type:** Infra / CI
  - **Branch:** `web-01-fix-ci-pipeline`
  - **Scope:** Add a PostgreSQL service container and test environment variables to `.github/workflows/ci.yml`, run `npm run prisma:generate` and migrations before `npm run build` and `npm run test:e2e`, and verify both `backend` and `frontend` CI jobs pass on pull requests.
- [ ] **`WEB-02` — Integrate Swagger / OpenAPI interactive documentation (`/api/docs`)**
  - **Type:** Backend
  - **Branch:** `web-02-swagger-openapi`
  - **Scope:** Implement ADR-07 by installing `@nestjs/swagger`, configuring the OpenAPI document at `/api/docs`, and annotating `health` and `auth` controllers/DTOs with clean request, response, and cookie-auth schemas.

#### Week 2 — Password Recovery End-to-End
- [ ] **`WEB-03` — Backend password reset token flow & dev mailer (Mailpit)**
  - **Type:** Backend + Infra
  - **Branch:** `web-03-password-reset-backend`
  - **Scope:** Add a `PasswordResetToken` model (hashed single-use token with expiration), add Mailpit to `docker-compose.yml` for local email capture, and implement `POST /auth/forgot-password` and `POST /auth/reset-password` with unit tests.
- [ ] **`WEB-04` — Connect `/forgot-password` and build `/reset-password` spatial UI**
  - **Type:** Frontend
  - **Branch:** `web-04-password-reset-frontend`
  - **Scope:** Wire `/forgot-password` to the new backend endpoint with confirmation feedback, and create the `/reset-password?token=...` spatial page to set a new password and redirect to `/sign-in`.

#### Week 3 — Global Navigation & User Account Settings *(🎯 Mentor Follow-up #1)*
- [ ] **`WEB-05` — User profile & account management API**
  - **Type:** Backend
  - **Branch:** `web-05-user-profile-api`
  - **Scope:** Add `GET /users/:username` (public creator profile metadata) and authenticated endpoints `PATCH /users/me` (display name, bio, avatar URL), `PATCH /users/me/password`, `GET /users/me/oauth`, and `DELETE /users/me` with unit/e2e tests.
- [ ] **`WEB-06` — Global navigation bar & `/settings` account page**
  - **Type:** Frontend
  - **Branch:** `web-06-nav-and-account-settings`
  - **Scope:** Upgrade `SiteHeader` with top-level links (`Download`, `Marketplace`, `Forum`) and an authenticated user menu, plus build `/settings` (profile info, password change, connected Google/GitHub badges, danger zone).

---

### Phase 2 — Pillar 1: Showcase & Desktop Application Downloads (Weeks 4–6)

#### Week 4 — Desktop Release Management & Download Page
- [ ] **`WEB-07` — Desktop releases & version metadata API**
  - **Type:** Backend
  - **Branch:** `web-07-desktop-releases-api`
  - **Scope:** Create a `DesktopRelease` & `ReleaseAsset` model (or cached GitHub Releases synchronization service for `Nebula-EIP/Nebula-App`) exposing `GET /releases/latest` and `GET /releases` with per-OS download URLs (Linux, Windows), SHA256 checksums, file sizes, and release notes.
- [ ] **`WEB-08` — OS-aware `/download` page & release history**
  - **Type:** Frontend
  - **Branch:** `web-08-download-page`
  - **Scope:** Build `/download` featuring automatic client OS detection for the primary download CTA, system requirements, quick installation instructions, checksum display, and an expandable changelog of previous versions.

#### Week 5 — Showcase Polish & Interactive Editor Preview
- [ ] **`WEB-09` — Interactive nodal demo section on the Landing Page**
  - **Type:** Frontend
  - **Branch:** `web-09-landing-interactive-demo`
  - **Scope:** Upgrade `/` using `SpatialCanvas` so visitors can drag sample C++ logic nodes on the landing page and preview the corresponding generated C++ snippet side-by-side, linking primary CTAs to `/download` and `/marketplace`.
- [ ] **`WEB-10` — Getting Started, FAQ & External Docs integration page**
  - **Type:** Frontend
  - **Branch:** `web-10-about-and-faq-page`
  - **Scope:** Add `/learn` (or `/faq`) using the design system `Accordion` and `Card` components to explain Nebula's modular nodal workflow, link cleanly to the Docusaurus documentation (`nebula-eip.github.io/Nebula-App`), and answer common setup questions.

#### Week 6 — Public Creator Profiles & Milestone Polish *(🎯 Mentor Follow-up #2 & Epitech Follow-up #1)*
- [ ] **`WEB-11` — Public user profile page (`/u/[username]`)**
  - **Type:** Frontend + Backend
  - **Branch:** `web-11-public-user-profile`
  - **Scope:** Add unique `username` handle support on `User` and build `/u/[username]` showing user bio, join date, published plugins placeholder, and recent forum activity placeholder.
- [ ] **`WEB-12` — Pillar 1 E2E tests, responsive polish & first `dev` → `main` release**
  - **Type:** QA / Fullstack
  - **Branch:** `web-12-pillar-1-polish`
  - **Scope:** Add backend E2E tests for auth/profile/releases, audit mobile responsiveness and dark/light theme contrast across all public & auth pages, and merge a clean Milestone 1 release into `main`.

---

### Phase 3 — Pillar 2: Free Plugin Marketplace — Browse & Discover (Weeks 7–9)

#### Week 7 — Marketplace Data Model & Read API
- [ ] **`WEB-13` — Prisma schema for Plugins, Versions, Categories & Dependencies**
  - **Type:** Backend (DB)
  - **Branch:** `web-13-marketplace-prisma-schema`
  - **Scope:** Design and migrate `Plugin` (`slug`, `name`, `tagline`, `description` Markdown, `authorId`, `category`, `tags`, `downloadsCount`), `PluginVersion` (`semver`, `changelog`, `nebulaMinVersion`, `platform`, `filePath`, `fileSize`, `sha256`), and `PluginDependency`, plus a seed script with realistic sample C/C++ modules.
- [ ] **`WEB-14` — Public Marketplace catalog, search, filter & detail API**
  - **Type:** Backend
  - **Branch:** `web-14-marketplace-read-api`
  - **Scope:** Implement `GET /plugins` (search query, category/tag/OS filtering, sort by popular/newest/updated, cursor or page pagination) and `GET /plugins/:slug` (full details, versions list, author info, dependencies) documented in Swagger.

#### Week 8 — Marketplace Catalog & Plugin Detail Pages
- [ ] **`WEB-15` — `/marketplace` catalog page with search, filters & pagination**
  - **Type:** Frontend
  - **Branch:** `web-15-marketplace-catalog-ui`
  - **Scope:** Build `/marketplace` using `SearchInput`, `Select`, category pills, plugin `Card` grid (author, tags, download count, rating), empty states, and `Pagination`.
- [ ] **`WEB-16` — `/marketplace/[slug]` plugin detail page**
  - **Type:** Frontend
  - **Branch:** `web-16-marketplace-detail-ui`
  - **Scope:** Build `/marketplace/[slug]` with rendered Markdown README, sidebar metadata (latest version, compatible Nebula-App version, target OS, license, dependencies links), version history tab, and Download button.

#### Week 9 — Free Plugin Download & Desktop App API Contract *(🎯 Mentor Follow-up #3)*
- [ ] **`WEB-17` — Plugin binary download endpoint & download counter tracking**
  - **Type:** Backend
  - **Branch:** `web-17-plugin-download-endpoint`
  - **Scope:** Implement `GET /plugins/:slug/versions/:version/download` streaming the module archive/binary, verifying integrity headers, and incrementing download statistics safely.
- [ ] **`WEB-18` — Desktop-App Marketplace integration endpoints & user library**
  - **Type:** Fullstack
  - **Branch:** `web-18-user-plugin-library`
  - **Scope:** Add `UserInstalledPlugin` bookmarking/"Add to my library" (`POST/DELETE /plugins/:slug/library`, `GET /users/me/library`) so logged-in users can save plugins on the web and sync their plugin list from `Nebula-App`.

---

### Phase 4 — Pillar 2: Free Plugin Marketplace — Creator Publishing & Reviews (Weeks 10–12)

#### Week 10 — Secure File Upload & Plugin Publishing API
- [ ] **`WEB-19` — Authenticated plugin & version publishing API with archive validation**
  - **Type:** Backend
  - **Branch:** `web-19-plugin-publish-api`
  - **Scope:** Implement `POST /plugins` (create listing), `PATCH /plugins/:slug` (edit metadata), and `POST /plugins/:slug/versions` (multipart upload of `.zip`/`.tar.gz`/`.so`/`.dll` package with size limits, extension/MIME checks, SHA256 calculation, and local/S3-compatible storage abstraction).
- [ ] **`WEB-20` — Creator Publish Studio UI (`/marketplace/publish`)**
  - **Type:** Frontend
  - **Branch:** `web-20-creator-publish-ui`
  - **Scope:** Build `/marketplace/publish` allowing authenticated creators to create a plugin listing (name, slug preview, category, tags, Markdown description preview) and upload their initial release binary.

#### Week 11 — Creator Dashboard & Version Management
- [ ] **`WEB-21` — Creator dashboard (`/dashboard/plugins`) & release new version UI**
  - **Type:** Frontend
  - **Branch:** `web-21-creator-dashboard-ui`
  - **Scope:** Build a creator workspace showing the user's published plugins, total downloads, metadata editor, and a "Publish new version" form (semver, changelog, binary upload, dependencies selector).
- [ ] **`WEB-22` — Plugin ratings & reviews API**
  - **Type:** Backend
  - **Branch:** `web-22-plugin-reviews-api`
  - **Scope:** Add `PluginReview` model (1–5 rating, comment, unique per user/plugin), aggregated `averageRating` on `Plugin`, and `GET / POST / DELETE /plugins/:slug/reviews` endpoints with tests.

#### Week 12 — Reviews UI & Marketplace Milestone Polish *(🎯 Mentor Follow-up #4 & Epitech Follow-up #2)*
- [ ] **`WEB-23` — Plugin reviews & star rating UI on `/marketplace/[slug]`**
  - **Type:** Frontend
  - **Branch:** `web-23-plugin-reviews-ui`
  - **Scope:** Add the Reviews tab/section on `/marketplace/[slug]` with rating breakdown, review submission form for logged-in users, and edit/delete controls for the author's own review.
- [ ] **`WEB-24` — Marketplace E2E test suite & security hardening**
  - **Type:** Backend / QA
  - **Branch:** `web-24-marketplace-e2e-tests`
  - **Scope:** Write comprehensive E2E tests covering plugin creation, version upload, catalog filtering, downloading, and reviews; verify ownership authorization (`403` when editing another user's plugin).

---

### Phase 5 — Pillar 3: Community Forum (Weeks 13–15)

#### Week 13 — Forum Schema & Core Threads API
- [ ] **`WEB-25` — Prisma schema & REST API for Forum Categories, Threads & Posts**
  - **Type:** Backend
  - **Branch:** `web-25-forum-threads-api`
  - **Scope:** Add `ForumCategory` (Announcements, General, Help & C++, Showcase, Plugin Discussion), `ForumThread` (title, slug, author, optional `pluginId` link, `isPinned`, `isSolved`, `isLocked`), and `ForumPost` (Markdown body, author, timestamps) with CRUD & paginated listing endpoints.
- [ ] **`WEB-26` — `/forum` community hub & category/search filtering UI**
  - **Type:** Frontend
  - **Branch:** `web-26-forum-hub-ui`
  - **Scope:** Build `/forum` displaying categories, search bar, filter tabs (Latest, Unanswered, Solved), thread cards with reply count, author badge, linked plugin tag, and pagination.

#### Week 14 — Thread Discussions & Creating Topics
- [ ] **`WEB-27` — `/forum/new` thread composer & `/forum/t/[id]` discussion page**
  - **Type:** Frontend
  - **Branch:** `web-27-forum-thread-discussion-ui`
  - **Scope:** Build `/forum/new` (category picker, optional plugin selector, Markdown editor + preview) and `/forum/t/[id]` showing the original post, chronological replies, `CommentBubble`/card styling, and inline reply composer.
- [ ] **`WEB-28` — Upvotes, "Mark as Solved" & edit/delete post controls**
  - **Type:** Fullstack
  - **Branch:** `web-28-forum-votes-and-solved`
  - **Scope:** Add `ForumPostVote` endpoint + UI toggle, allow thread authors to mark a reply as the accepted solution (highlighting it at the top), and allow users to edit or delete their own posts with `ConfirmationDialog`.

#### Week 15 — Ecosystem Cross-Linking *(🎯 Mentor Follow-up #5)*
- [ ] **`WEB-29` — Bridge Marketplace & Forum ("Discussions" tab on each Plugin)**
  - **Type:** Fullstack
  - **Branch:** `web-29-plugin-forum-bridge`
  - **Scope:** Add a "Discussions" tab on `/marketplace/[slug]` listing forum threads tagged with that plugin and a "Ask a question about this plugin" shortcut pre-filling `/forum/new`.
- [ ] **`WEB-30` — Enrich Public Profile (`/u/[username]`) with Plugins & Forum activity**
  - **Type:** Fullstack
  - **Branch:** `web-30-profile-ecosystem-activity`
  - **Scope:** Connect `/u/[username]` to real published plugins, total plugin downloads, and recent forum threads/solutions authored by that user.

---

### Phase 6 — Moderation, Deployment & Optional Monetization (Weeks 16–18+)

#### Week 16 — Roles, Moderation & Production Containers
- [ ] **`WEB-31` — User roles (`USER` / `ADMIN`), content reporting & basic moderation**
  - **Type:** Fullstack
  - **Branch:** `web-31-roles-and-moderation`
  - **Scope:** Add `role` to `User`, admin guards to pin/lock/delete abusive forum threads or unpublish malicious plugins, and a simple "Report" action for community members.
- [ ] **`WEB-32` — Production Dockerfiles, healthchecks & deployment pipeline**
  - **Type:** Infra / DevOps
  - **Branch:** `web-32-production-containers`
  - **Scope:** Implement ADR-05 production multi-stage `Dockerfile`s for `backend` and `frontend`, production Compose / reverse-proxy config, automatic Prisma migration on boot, and deployment workflow.

#### Week 17 — Hardening, SEO & Final Polish
- [ ] **`WEB-33` — API rate limiting, Helmet security headers & upload quotas**
  - **Type:** Backend
  - **Branch:** `web-33-security-rate-limiting`
  - **Scope:** Add `@nestjs/throttler` (strict limits on auth, password reset, and file uploads), HTTP security headers, and structured request logging.
- [ ] **`WEB-34` — SEO metadata, OpenGraph social cards, sitemap & custom 404/500 pages**
  - **Type:** Frontend
  - **Branch:** `web-34-seo-and-error-pages`
  - **Scope:** Add dynamic OpenGraph metadata for plugins and forum threads, `sitemap.ts`, `robots.ts`, and nodal-themed `not-found.tsx` / `error.tsx` pages.

#### Week 18 (Stretch / Optional Backlog) — Paid Plugins & Stripe Monetization *(🎯 Mentor Follow-up #6 & Epitech Follow-up #3)*
- [ ] **`WEB-35` — Stripe Checkout & Webhook integration for paid plugins**
  - **Type:** Backend
  - **Branch:** `web-35-stripe-paid-plugins-api`
  - **Scope:** Add optional `priceCents` to `Plugin`, `PluginPurchase` table, Stripe Checkout session creation, webhook signature verification, and purchase-gated binary download checks.
- [ ] **`WEB-36` — Paid plugin purchase flow, price filters & purchase history UI**
  - **Type:** Frontend
  - **Branch:** `web-36-stripe-paid-plugins-ui`
  - **Scope:** Add Free/Paid filter on `/marketplace`, "Buy plugin" CTA redirecting to Stripe Checkout, post-purchase success screen, and a "Purchased plugins" section in `/settings`.
