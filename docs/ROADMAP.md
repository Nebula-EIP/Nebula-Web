# Nebula-Web - Product Roadmap & Issue Backlog

> **Living Document** - This file tracks the full feature backlog and weekly execution plan for **Nebula-Web**, synchronized with the Linear project [**Nebula - Site Web**](https://linear.app/nebula-app-eip/project/nebula-site-web-4f3b1896e8bb).
> - **Default pace:** 2 issues (= 2 Pull Requests into `dev`) per week. If velocity needs to increase ahead of a milestone, pull 3 issues/week from the queue.
> - **Checkpoints:** Mentor sync every **4 weeks** (1h session, starting week of Jan 18 after W5: W5, W9, W13, W17) • Epitech follow-up every **6 weeks** (12 issues: W6, W12, W18).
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
| **Phase 1 - CI, API Docs & Complete User Account** | W1 - W3 | `NEB-104` → `NEB-109` | **Phase 1 Complete** (End of W3) | Green CI, Swagger, Password Reset, User Profile & Account Settings, Global Nav |
| **Phase 2 - Pillar 1: Showcase & Desktop Downloads** | W4 - W6 | `NEB-110` → `NEB-115` | **Mentor Follow-up #1** (End of W5) & **Epitech Follow-up #1** (End of W6) | Desktop Releases API, OS-aware `/download` page, Changelog, Rich Landing v2 & Docs/FAQ |
| **Phase 3 - Pillar 2: Free Plugin Marketplace (Part 1: Read & Discover)** | W7 - W9 | `NEB-116` → `NEB-121` | **Mentor Follow-up #2** (End of W9) | Plugin DB Schema, Catalog & Search API, `/marketplace` Browse UI, `/marketplace/[slug]` Detail UI |
| **Phase 4 - Pillar 2: Free Plugin Marketplace (Part 2: Publish, Desktop Sync & Reviews)** | W10 - W12 | `NEB-122` → `NEB-127` | **Epitech Follow-up #2** (End of W12) | Binary Upload & Storage, Creator Publish Studio, Creator Dashboard, Ratings/Reviews & Desktop App API |
| **Phase 5 - Pillar 3: Community Forum** | W13 - W15 | `NEB-128` → `NEB-133` | **Mentor Follow-up #3** (End of W13) | Forum DB Schema, Threads & Replies API, `/forum` Hub, Thread Discussion UI, Votes/Solved & Plugin Links |
| **Phase 6 - Moderation, Production Deployment & Optional Monetization** | W16 - W18 | `NEB-134` → `NEB-139` | **Mentor Follow-up #4** (End of W17) & **Epitech Follow-up #3** (End of W18) | Admin Moderation, Production Docker & Deployment, SEO/Rate-Limiting, Optional Stripe Paid Plugins |

---

## Detailed Weekly Plan & Issue Backlog

### Phase 1 - CI, API Docs & Complete User Account (Weeks 1-3)

#### Week 1 - Tooling & API Contract
- [x] **[`NEB-104`](https://linear.app/nebula-app-eip/issue/NEB-104) - Fix GitHub Actions CI pipeline & E2E PostgreSQL service**
  - **Type:** Infra / CI
  - **Branch:** `neb-104-fix-github-actions-ci-pipeline-and-e2e-postgresql`
  - **Scope:** Add a PostgreSQL service container and test environment variables to `.github/workflows/ci.yml`, run `npm run prisma:generate` and migrations before `npm run build` and `npm run test:e2e`, and verify both `backend` and `frontend` CI jobs pass on pull requests.
- [x] **[`NEB-105`](https://linear.app/nebula-app-eip/issue/NEB-105) - Integrate Swagger / OpenAPI interactive documentation (`/api/docs`)**
  - **Type:** Backend
  - **Branch:** `neb-105-integrate-swagger-openapi-interactive-documentation`
  - **Scope:** Implement ADR-07 by installing `@nestjs/swagger`, configuring the OpenAPI document at `/api/docs`, and annotating `health` and `auth` controllers/DTOs with clean request, response, and cookie-auth schemas.

#### Week 2 - Password Recovery End-to-End
- [x] **[`NEB-106`](https://linear.app/nebula-app-eip/issue/NEB-106) - Backend password reset token flow & dev mailer (Mailpit)**
  - **Type:** Backend + Infra
  - **Branch:** `neb-106-backend-password-reset-token-flow-and-local-mailpit`
  - **Scope:** Add a `PasswordResetToken` model (hashed single-use token with expiration), add Mailpit to `docker-compose.yml` for local email capture, and implement `POST /auth/forgot-password` and `POST /auth/reset-password` with unit tests.
- [x] **[`NEB-107`](https://linear.app/nebula-app-eip/issue/NEB-107) - Connect `/forgot-password` and build `/reset-password` spatial UI**
  - **Type:** Frontend
  - **Branch:** `neb-107-connect-forgot-password-and-build-reset-password`
  - **Scope:** Wire `/forgot-password` to the new backend endpoint with confirmation feedback, and create the `/reset-password?token=...` spatial page to set a new password and redirect to `/sign-in`.

#### Week 3 - Global Navigation & User Account Settings
- [ ] **[`NEB-108`](https://linear.app/nebula-app-eip/issue/NEB-108) - User profile & account management API**
  - **Type:** Backend
  - **Branch:** `neb-108-user-profile-and-account-management-api`
  - **Scope:** Add `GET /users/:username` (public creator profile metadata) and authenticated endpoints `PATCH /users/me` (display name, bio, avatar URL), `PATCH /users/me/password`, `GET /users/me/oauth`, and `DELETE /users/me` with unit/e2e tests.
- [ ] **[`NEB-109`](https://linear.app/nebula-app-eip/issue/NEB-109) - Global navigation bar & `/settings` account page**
  - **Type:** Frontend
  - **Branch:** `neb-109-global-navigation-bar-and-settings-account-page`
  - **Scope:** Upgrade `SiteHeader` with top-level links (`Download`, `Marketplace`, `Forum`) and an authenticated user menu, plus build `/settings` (profile info, password change, connected Google/GitHub badges, danger zone).

---

### Phase 2 - Pillar 1: Showcase & Desktop Application Downloads (Weeks 4-6)

#### Week 4 - Desktop Release Management & Download Page
- [ ] **[`NEB-110`](https://linear.app/nebula-app-eip/issue/NEB-110) - Desktop releases & version metadata API**
  - **Type:** Backend
  - **Branch:** `neb-110-desktop-releases-and-version-metadata-api`
  - **Scope:** Create a `DesktopRelease` & `ReleaseAsset` model (or cached GitHub Releases synchronization service for `Nebula-EIP/Nebula-App`) exposing `GET /releases/latest` and `GET /releases` with per-OS download URLs (Linux, Windows), SHA256 checksums, file sizes, and release notes.
- [ ] **[`NEB-111`](https://linear.app/nebula-app-eip/issue/NEB-111) - OS-aware `/download` page & release history**
  - **Type:** Frontend
  - **Branch:** `neb-111-os-aware-download-page-and-release-history-ui`
  - **Scope:** Build `/download` featuring automatic client OS detection for the primary download CTA, system requirements, quick installation instructions, checksum display, and an expandable changelog of previous versions.

#### Week 5 - Showcase Polish & Interactive Editor Preview *(🎯 Mentor Follow-up #1 - Week of Jan 18)*
- [ ] **[`NEB-112`](https://linear.app/nebula-app-eip/issue/NEB-112) - Interactive nodal demo section on the Landing Page**
  - **Type:** Frontend
  - **Branch:** `neb-112-interactive-nodal-demo-section-on-the-landing-page`
  - **Scope:** Upgrade `/` using `SpatialCanvas` so visitors can drag sample C++ logic nodes on the landing page and preview the corresponding generated C++ snippet side-by-side, linking primary CTAs to `/download` and `/marketplace`.
- [ ] **[`NEB-113`](https://linear.app/nebula-app-eip/issue/NEB-113) - Getting Started, FAQ & External Docs integration page**
  - **Type:** Frontend
  - **Branch:** `neb-113-getting-started-faq-and-external-documentation`
  - **Scope:** Add `/learn` (or `/faq`) using the design system `Accordion` and `Card` components to explain Nebula's modular nodal workflow, link cleanly to the Docusaurus documentation (`nebula-eip.github.io/Nebula-App`), and answer common setup questions.

#### Week 6 - Public Creator Profiles & Milestone Polish *(🎯 Epitech Follow-up #1)*
- [ ] **[`NEB-114`](https://linear.app/nebula-app-eip/issue/NEB-114) - Public user profile page (`/u/[username]`)**
  - **Type:** Frontend + Backend
  - **Branch:** `neb-114-public-creator-profile-api-and-uusername-page`
  - **Scope:** Add unique `username` handle support on `User` and build `/u/[username]` showing user bio, join date, published plugins placeholder, and recent forum activity placeholder.
- [ ] **[`NEB-115`](https://linear.app/nebula-app-eip/issue/NEB-115) - Pillar 1 E2E tests, responsive polish & first `dev` → `main` release**
  - **Type:** QA / Fullstack
  - **Branch:** `neb-115-pillar-1-e2e-test-suite-responsive-polish-and-first`
  - **Scope:** Add backend E2E tests for auth/profile/releases, audit mobile responsiveness and dark/light theme contrast across all public & auth pages, and merge a clean Milestone 1 release into `main`.

---

### Phase 3 - Pillar 2: Free Plugin Marketplace - Browse & Discover (Weeks 7-9)

#### Week 7 - Marketplace Data Model & Read API
- [ ] **[`NEB-116`](https://linear.app/nebula-app-eip/issue/NEB-116) - Prisma schema for Plugins, Versions, Categories & Dependencies**
  - **Type:** Backend (DB)
  - **Branch:** `neb-116-prisma-schema-and-seed-data-for-plugins-versions-and`
  - **Scope:** Design and migrate `Plugin` (`slug`, `name`, `tagline`, `description` Markdown, `authorId`, `category`, `tags`, `downloadsCount`), `PluginVersion` (`semver`, `changelog`, `nebulaMinVersion`, `platform`, `filePath`, `fileSize`, `sha256`), and `PluginDependency`, plus a seed script with realistic sample C/C++ modules.
- [ ] **[`NEB-117`](https://linear.app/nebula-app-eip/issue/NEB-117) - Public Marketplace catalog, search, filter & detail API**
  - **Type:** Backend
  - **Branch:** `neb-117-public-marketplace-catalog-search-filter-and-plugin`
  - **Scope:** Implement `GET /plugins` (search query, category/tag/OS filtering, sort by popular/newest/updated, cursor or page pagination) and `GET /plugins/:slug` (full details, versions list, author info, dependencies) documented in Swagger.

#### Week 8 - Marketplace Catalog & Plugin Detail Pages
- [ ] **[`NEB-118`](https://linear.app/nebula-app-eip/issue/NEB-118) - `/marketplace` catalog page with search, filters & pagination**
  - **Type:** Frontend
  - **Branch:** `neb-118-marketplace-catalog-page-with-search-filters-and`
  - **Scope:** Build `/marketplace` using `SearchInput`, `Select`, category pills, plugin `Card` grid (author, tags, download count, rating), empty states, and `Pagination`.
- [ ] **[`NEB-119`](https://linear.app/nebula-app-eip/issue/NEB-119) - `/marketplace/[slug]` plugin detail page**
  - **Type:** Frontend
  - **Branch:** `neb-119-marketplaceslug-plugin-detail-page-with-markdown`
  - **Scope:** Build `/marketplace/[slug]` with rendered Markdown README, sidebar metadata (latest version, compatible Nebula-App version, target OS, license, dependencies links), version history tab, and Download button.

#### Week 9 - Free Plugin Download & Desktop App API Contract *(🎯 Mentor Follow-up #2)*
- [ ] **[`NEB-120`](https://linear.app/nebula-app-eip/issue/NEB-120) - Plugin binary download endpoint & download counter tracking**
  - **Type:** Backend
  - **Branch:** `neb-120-plugin-binary-download-endpoint-and-download-counter`
  - **Scope:** Implement `GET /plugins/:slug/versions/:version/download` streaming the module archive/binary, verifying integrity headers, and incrementing download statistics safely.
- [ ] **[`NEB-121`](https://linear.app/nebula-app-eip/issue/NEB-121) - Desktop-App Marketplace integration endpoints & user library**
  - **Type:** Fullstack
  - **Branch:** `neb-121-user-plugin-library-and-desktop-app-synchronization`
  - **Scope:** Add `UserInstalledPlugin` bookmarking/"Add to my library" (`POST/DELETE /plugins/:slug/library`, `GET /users/me/library`) so logged-in users can save plugins on the web and sync their plugin list from `Nebula-App`.

---

### Phase 4 - Pillar 2: Free Plugin Marketplace - Creator Publishing & Reviews (Weeks 10-12)

#### Week 10 - Secure File Upload & Plugin Publishing API
- [ ] **[`NEB-122`](https://linear.app/nebula-app-eip/issue/NEB-122) - Authenticated plugin & version publishing API with archive validation**
  - **Type:** Backend
  - **Branch:** `neb-122-authenticated-plugin-and-version-publishing-api-with`
  - **Scope:** Implement `POST /plugins` (create listing), `PATCH /plugins/:slug` (edit metadata), and `POST /plugins/:slug/versions` (multipart upload of `.zip`/`.tar.gz`/`.so`/`.dll` package with size limits, extension/MIME checks, SHA256 calculation, and local/S3-compatible storage abstraction).
- [ ] **[`NEB-123`](https://linear.app/nebula-app-eip/issue/NEB-123) - Creator Publish Studio UI (`/marketplace/publish`)**
  - **Type:** Frontend
  - **Branch:** `neb-123-creator-publish-studio-ui-marketplacepublish`
  - **Scope:** Build `/marketplace/publish` allowing authenticated creators to create a plugin listing (name, slug preview, category, tags, Markdown description preview) and upload their initial release binary.

#### Week 11 - Creator Dashboard & Version Management
- [ ] **[`NEB-124`](https://linear.app/nebula-app-eip/issue/NEB-124) - Creator dashboard (`/dashboard/plugins`) & release new version UI**
  - **Type:** Frontend
  - **Branch:** `neb-124-creator-dashboard-dashboardplugins-and-new-version`
  - **Scope:** Build a creator workspace showing the user's published plugins, total downloads, metadata editor, and a "Publish new version" form (semver, changelog, binary upload, dependencies selector).
- [ ] **[`NEB-125`](https://linear.app/nebula-app-eip/issue/NEB-125) - Plugin ratings & reviews API**
  - **Type:** Backend
  - **Branch:** `neb-125-plugin-star-ratings-and-user-reviews-api`
  - **Scope:** Add `PluginReview` model (1-5 rating, comment, unique per user/plugin), aggregated `averageRating` on `Plugin`, and `GET / POST / DELETE /plugins/:slug/reviews` endpoints with tests.

#### Week 12 - Reviews UI & Marketplace Milestone Polish *(🎯 Epitech Follow-up #2)*
- [ ] **[`NEB-126`](https://linear.app/nebula-app-eip/issue/NEB-126) - Plugin reviews & star rating UI on `/marketplace/[slug]`**
  - **Type:** Frontend
  - **Branch:** `neb-126-plugin-reviews-and-star-rating-ui-on-marketplaceslug`
  - **Scope:** Add the Reviews tab/section on `/marketplace/[slug]` with rating breakdown, review submission form for logged-in users, and edit/delete controls for the author's own review.
- [ ] **[`NEB-127`](https://linear.app/nebula-app-eip/issue/NEB-127) - Marketplace E2E test suite & security hardening**
  - **Type:** Backend / QA
  - **Branch:** `neb-127-marketplace-e2e-test-suite-and-authorization`
  - **Scope:** Write comprehensive E2E tests covering plugin creation, version upload, catalog filtering, downloading, and reviews; verify ownership authorization (`403` when editing another user's plugin).

---

### Phase 5 - Pillar 3: Community Forum (Weeks 13-15)

#### Week 13 - Forum Schema & Core Threads API *(🎯 Mentor Follow-up #3)*
- [ ] **[`NEB-128`](https://linear.app/nebula-app-eip/issue/NEB-128) - Prisma schema & REST API for Forum Categories, Threads & Posts**
  - **Type:** Backend
  - **Branch:** `neb-128-prisma-schema-and-rest-api-for-forum-categories`
  - **Scope:** Add `ForumCategory` (Announcements, General, Help & C++, Showcase, Plugin Discussion), `ForumThread` (title, slug, author, optional `pluginId` link, `isPinned`, `isSolved`, `isLocked`), and `ForumPost` (Markdown body, author, timestamps) with CRUD & paginated listing endpoints.
- [ ] **[`NEB-129`](https://linear.app/nebula-app-eip/issue/NEB-129) - `/forum` community hub & category/search filtering UI**
  - **Type:** Frontend
  - **Branch:** `neb-129-forum-community-hub-with-categories-search-and`
  - **Scope:** Build `/forum` displaying categories, search bar, filter tabs (Latest, Unanswered, Solved), thread cards with reply count, author badge, linked plugin tag, and pagination.

#### Week 14 - Thread Discussions & Creating Topics
- [ ] **[`NEB-130`](https://linear.app/nebula-app-eip/issue/NEB-130) - `/forum/new` thread composer & `/forum/t/[id]` discussion page**
  - **Type:** Frontend
  - **Branch:** `neb-130-forumnew-thread-composer-and-forumtid-discussion`
  - **Scope:** Build `/forum/new` (category picker, optional plugin selector, Markdown editor + preview) and `/forum/t/[id]` showing the original post, chronological replies, `CommentBubble`/card styling, and inline reply composer.
- [ ] **[`NEB-131`](https://linear.app/nebula-app-eip/issue/NEB-131) - Upvotes, "Mark as Solved" & edit/delete post controls**
  - **Type:** Fullstack
  - **Branch:** `neb-131-forum-post-upvotes-accepted-solution-status-and`
  - **Scope:** Add `ForumPostVote` endpoint + UI toggle, allow thread authors to mark a reply as the accepted solution (highlighting it at the top), and allow users to edit or delete their own posts with `ConfirmationDialog`.

#### Week 15 - Ecosystem Cross-Linking
- [ ] **[`NEB-132`](https://linear.app/nebula-app-eip/issue/NEB-132) - Bridge Marketplace & Forum ("Discussions" tab on each Plugin)**
  - **Type:** Fullstack
  - **Branch:** `neb-132-bridge-marketplace-and-forum-with-a-discussions-tab`
  - **Scope:** Add a "Discussions" tab on `/marketplace/[slug]` listing forum threads tagged with that plugin and a "Ask a question about this plugin" shortcut pre-filling `/forum/new`.
- [ ] **[`NEB-133`](https://linear.app/nebula-app-eip/issue/NEB-133) - Enrich Public Profile (`/u/[username]`) with Plugins & Forum activity**
  - **Type:** Fullstack
  - **Branch:** `neb-133-enrich-public-profile-uusername-with-plugins-and`
  - **Scope:** Connect `/u/[username]` to real published plugins, total plugin downloads, and recent forum threads/solutions authored by that user.

---

### Phase 6 - Moderation, Deployment & Optional Monetization (Weeks 16-18+)

#### Week 16 - Roles, Moderation & Production Containers
- [ ] **[`NEB-134`](https://linear.app/nebula-app-eip/issue/NEB-134) - User roles (`USER` / `ADMIN`), content reporting & basic moderation**
  - **Type:** Fullstack
  - **Branch:** `neb-134-user-roles-user-admin-content-reporting-and`
  - **Scope:** Add `role` to `User`, admin guards to pin/lock/delete abusive forum threads or unpublish malicious plugins, and a simple "Report" action for community members.
- [ ] **[`NEB-135`](https://linear.app/nebula-app-eip/issue/NEB-135) - Production Dockerfiles, healthchecks & deployment pipeline**
  - **Type:** Infra / DevOps
  - **Branch:** `neb-135-production-multi-stage-dockerfiles-healthchecks-and`
  - **Scope:** Implement ADR-05 production multi-stage `Dockerfile`s for `backend` and `frontend`, production Compose / reverse-proxy config, automatic Prisma migration on boot, and deployment workflow.

#### Week 17 - Hardening, SEO & Final Polish *(🎯 Mentor Follow-up #4)*
- [ ] **[`NEB-136`](https://linear.app/nebula-app-eip/issue/NEB-136) - API rate limiting, Helmet security headers & upload quotas**
  - **Type:** Backend
  - **Branch:** `neb-136-api-rate-limiting-nestjsthrottler-helmet-security`
  - **Scope:** Add `@nestjs/throttler` (strict limits on auth, password reset, and file uploads), HTTP security headers, and structured request logging.
- [ ] **[`NEB-137`](https://linear.app/nebula-app-eip/issue/NEB-137) - SEO metadata, OpenGraph social cards, sitemap & custom 404/500 pages**
  - **Type:** Frontend
  - **Branch:** `neb-137-seo-metadata-dynamic-opengraph-cards-sitemap-and`
  - **Scope:** Add dynamic OpenGraph metadata for plugins and forum threads, `sitemap.ts`, `robots.ts`, and nodal-themed `not-found.tsx` / `error.tsx` pages.

#### Week 18 (Stretch / Optional Backlog) - Paid Plugins & Stripe Monetization *(🎯 Epitech Follow-up #3)*
- [ ] **[`NEB-138`](https://linear.app/nebula-app-eip/issue/NEB-138) - Stripe Checkout & Webhook integration for paid plugins**
  - **Type:** Backend
  - **Branch:** `neb-138-stripe-checkout-and-webhook-integration-for-optional`
  - **Scope:** Add optional `priceCents` to `Plugin`, `PluginPurchase` table, Stripe Checkout session creation, webhook signature verification, and purchase-gated binary download checks.
- [ ] **[`NEB-139`](https://linear.app/nebula-app-eip/issue/NEB-139) - Paid plugin purchase flow, price filters & purchase history UI**
  - **Type:** Frontend
  - **Branch:** `neb-139-paid-plugin-purchase-flow-price-filters-and-purchase`
  - **Scope:** Add Free/Paid filter on `/marketplace`, "Buy plugin" CTA redirecting to Stripe Checkout, post-purchase success screen, and a "Purchased plugins" section in `/settings`.
