# HackScore-AI

**Real-Time AI Judging for Hackathon Pitches**

HackScore-AI is a chat-based AI judging system that simulates a real hackathon judging panel using multi-agent AI evaluation, providing structured, rubric-driven feedback for hackathon projects.

## 🚀 Project Status

- ✅ **Phase 1: Project Setup & Infrastructure** - Complete
- ✅ **Phase 2: Database & Authentication** - Complete
- 🔄 **Phase 3: Backend API Foundation** - In Progress
- ⏳ **Phase 4: LangGraph Agent System** - Pending
- ⏳ **Phase 5: Frontend Core** - Pending

See [docs/steps.md](docs/steps.md) for detailed progress tracking.

## 🏗️ Architecture

This is a **pnpm workspace monorepo** managed with **Turborepo**.

### Apps and Packages

- `apps/api` - Express.js backend with Prisma ORM (Port: 4000)
- `apps/web` - Vite + React frontend (Port: 3000)
- `apps/docs` - Next.js documentation site
- `@hackscore/shared` - Shared TypeScript types
- `@hackscore/ui` - shadcn/ui component library
- `@repo/eslint-config` - Shared ESLint configurations
- `@repo/typescript-config` - Shared TypeScript configurations

### Tech Stack

**Backend:**
- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- Passport.js (Authentication)
- LangGraph (AI Agent Orchestration)
- OpenAI/Gemini (LLM Provider)

**Frontend:**
- React + Vite + TypeScript
- Tailwind CSS v4
- shadcn/ui components

**Infrastructure:**
- Docker Compose (PostgreSQL, Redis)
- pnpm workspaces
- Turborepo

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- pnpm 9+
- Docker & Docker Compose

### 1. Clone and Install

```bash
git clone <repository-url>
cd HackScore-AI
pnpm install
```

### 2. Environment Setup

```bash
# Copy environment template
cp .env.example apps/api/.env

# Generate secure AUTH_SECRET
openssl rand -base64 32

# Update apps/api/.env with:
# - DATABASE_URL (already configured)
# - AUTH_SECRET (generated above)
# - GOOGLE_CLIENT_ID (from Google Console)
# - GOOGLE_CLIENT_SECRET (from Google Console)
```

### 3. Start Database

```bash
docker compose up -d postgres
```

### 4. Run Migrations & Seed

```bash
cd apps/api
pnpm prisma migrate dev
pnpm db:seed
```

### 5. Start Development Servers

```bash
# Option 1: Start all apps with Turborepo
cd ../..
pnpm dev

# Option 2: Start API only
cd apps/api
pnpm dev
```

### 6. Verify Setup

```bash
# Check API health
curl http://localhost:4000/health

# Check authentication
curl http://localhost:4000/api/auth/session

# Open Swagger API Documentation
open http://localhost:4000/api-docs
```

## 📚 Documentation

- [Project Overview](docs/project-overview.md) - Detailed specification
- [Development Steps](docs/steps.md) - Task tracking
- [Swagger Guide](docs/swagger-guide.md) - **Interactive API testing**
- [Authentication Guide](docs/authentication.md) - Auth setup & API
- [Database Reference](docs/database-reference.md) - Database commands
- [Phase 2 Summary](docs/phase-2-summary.md) - Latest progress

## 🧪 API Testing

**Swagger UI** provides interactive API documentation where you can test all endpoints directly from your browser:

**URL:** http://localhost:4000/api-docs

Features:
- 📖 Complete endpoint documentation
- 🧪 Try endpoints directly in browser
- 🔐 Session-based authentication
- 📊 Request/response examples
- ✅ Schema validation

See [Swagger Guide](docs/swagger-guide.md) for detailed testing workflows.

## 🔐 Authentication

The system supports:

- **Google OAuth 2.0** (production-ready)
- **Magic Link Email** (simplified for MVP)

See [Authentication Guide](docs/authentication.md) for setup instructions.

## 💾 Database

### Schema

- `users` - User accounts
- `chat_sessions` - Evaluation sessions  
- `messages` - Chat messages (user + agent)
- `uploaded_files` - File uploads metadata
- `session` - Session storage (auto-created)

### Commands

```bash
cd apps/api

# Open Prisma Studio
pnpm db:studio

# Create migration
pnpm prisma migrate dev --name migration_name

# Reset database
pnpm db:reset

# Seed data
pnpm db:seed
```

See [Database Reference](docs/database-reference.md) for more commands.

You can build a specific package by using a [filter](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters):

```
# With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended)
turbo build --filter=docs

# Without [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation), use your package manager
npx turbo build --filter=docs
yarn exec turbo build --filter=docs
pnpm exec turbo build --filter=docs
```

### Develop

To develop all apps and packages, run the following command:

```
cd my-turborepo

# With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended)
turbo dev

# Without [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation), use your package manager
npx turbo dev
yarn exec turbo dev
pnpm exec turbo dev
```

You can develop a specific package by using a [filter](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters):

```
# With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended)
turbo dev --filter=web

# Without [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation), use your package manager
npx turbo dev --filter=web
yarn exec turbo dev --filter=web
pnpm exec turbo dev --filter=web
```

### Remote Caching

> [!TIP]
> Vercel Remote Cache is free for all plans. Get started today at [vercel.com](https://vercel.com/signup?/signup?utm_source=remote-cache-sdk&utm_campaign=free_remote_cache).

Turborepo can use a technique known as [Remote Caching](https://turborepo.dev/docs/core-concepts/remote-caching) to share cache artifacts across machines, enabling you to share build caches with your team and CI/CD pipelines.

By default, Turborepo will cache locally. To enable Remote Caching you will need an account with Vercel. If you don't have an account you can [create one](https://vercel.com/signup?utm_source=turborepo-examples), then enter the following commands:

```
cd my-turborepo

# With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended)
turbo login

# Without [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation), use your package manager
npx turbo login
yarn exec turbo login
pnpm exec turbo login
```

This will authenticate the Turborepo CLI with your [Vercel account](https://vercel.com/docs/concepts/personal-accounts/overview).

Next, you can link your Turborepo to your Remote Cache by running the following command from the root of your Turborepo:

```
# With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended)
turbo link

# Without [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation), use your package manager
npx turbo link
yarn exec turbo link
pnpm exec turbo link
```

## Useful Links

Learn more about the power of Turborepo:

- [Tasks](https://turborepo.dev/docs/crafting-your-repository/running-tasks)
- [Caching](https://turborepo.dev/docs/crafting-your-repository/caching)
- [Remote Caching](https://turborepo.dev/docs/core-concepts/remote-caching)
- [Filtering](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters)
- [Configuration Options](https://turborepo.dev/docs/reference/configuration)
- [CLI Usage](https://turborepo.dev/docs/reference/command-line-reference)
