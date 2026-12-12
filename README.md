# Nebula - Web

Nebula Web is the public website, plugin marketplace, and community forum accompanying the Nebula desktop application. It also provides the backend services used by the website and the desktop app.

> **Status:** Early development - project foundations and core interfaces are under active development.

## Overview

Nebula Web is divided into three main areas:

- a public showcase presenting Nebula and providing the desktop application download
- an account-based marketplace where users can discover, buy, and sell plugins
- a community forum for plugin discussions and general conversations

The repository contains both the public-facing web application and its API. The marketplace is designed to serve the website as well as the Nebula desktop application.

## Architecture

| Component | Role |
|---|---|
| `frontend` | Next.js website, marketplace, and forum interface |
| `backend` | NestJS REST API consumed by the website and desktop application |
| PostgreSQL | Relational database for users, plugins, marketplace data, and discussions |
| Prisma | Database schema, migrations, and type-safe database access |
| Swagger / OpenAPI | Interactive API documentation and API contract |
| `docs` | Architecture Decision Records explaining the project's technical choices |
