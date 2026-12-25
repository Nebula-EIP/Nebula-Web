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

## Prerequisites

- Node.js 22
- npm
- Docker with Docker Compose

## Quick Start

```bash
git clone https://github.com/Nebula-EIP/Nebula-Web.git
cd Nebula-Web
```

Start PostgreSQL, Adminer, and Mailpit:

```bash
docker compose up -d
```

Install and start the backend:

```bash
cd backend
npm ci
npm run start:dev
```

In another terminal, install and start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

The local services are then available at:

| Service | Address |
|---|---|
| Frontend | <http://localhost:3000> |
| Backend | <http://localhost:3001> |
| Swagger UI | <http://localhost:3001/api/docs> |
| Mailpit Web UI | <http://localhost:8025> |
| Mailpit SMTP | `localhost:1025` |
| Adminer | <http://localhost:8080> |
| PostgreSQL | `localhost:5432` |

## Project Structure

```text
backend/             NestJS API
  src/               Backend source code
frontend/            Next.js website
  src/               Frontend source code
docs/                Architecture decisions
.github/workflows/   CI/CD workflows
docker-compose.yml   Local PostgreSQL, Adminer, and Mailpit services
```

## Documentation

The current architecture and stack decisions are documented in [`docs/`](docs/README.md). These records explain not only what was selected, but why each decision was made and which alternatives were considered.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request - it covers the branching strategy, commit conventions, and required checks.

## License

This project is licensed under the terms of the [LICENSE](LICENSE) file.
