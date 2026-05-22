# HackScore-AI

Professional, reproducible AI judging for hackathon pitches.

HackScore-AI is a production-minded prototype that evaluates project submissions using a LangGraph multi-agent pipeline and a fixed five-category rubric. The system streams evaluation progress via Server-Sent Events (SSE) while persisting every event so evaluations can be replayed verbatim.

## Team Members

| No. | Name | ID |
|-----|------|-----|
| 1. | Estifanose Sahilu | UGR/25427/14 |
| 2. | Sirajudin Seid | UGR/31238/15 |
| 3. | Efrata Wendwesen | UGR/30440/15 |
| 4. | Gabrella Shemelis | UGR/30575/15 |
| 5. | Frewoini Zerihun | UGR/30567/15 |
| 6. | Betelhem Yehuala | UGR/30284/15 |

**Key Features**

- **Multi-agent evaluation:** Parallel category evaluators orchestrated by LangGraph produce numeric scores and concise reasoning.
- **Fixed rubric:** Five categories — Innovation, Technical Complexity, Practical Impact, Clarity & Presentation, Feasibility — each scored 1–10.
- **Real-time streaming + persistence:** SSE for live UX; every SSE event is written to the database before delivery for faithful replay.
- **Submission ingestion:** Text inputs and file uploads (max 3 files, 5 MB each) are processed and included in the evaluation context.

**Repository Snapshot**

- `apps/api` — Express backend, Prisma ORM, LangGraph agents, SSE evaluation endpoint
- `apps/web` — Vite + React frontend (evaluation UI and SSE client)
- `apps/docs` — Next.js documentation site
- `packages/*` — shared types, UI components, and workspace configs

**Tech Stack**

- Backend: Node.js, Express, TypeScript, Prisma, PostgreSQL
- Frontend: React, Vite, TypeScript, Tailwind CSS, shadcn/ui
- AI: LangGraph orchestration with OpenAI/Gemini LLMs
- Infra: pnpm workspace, Turborepo, Docker Compose for local services

## Quickstart (development)

1. Install dependencies at repo root:

```bash
pnpm install
```

2. Start local services (Postgres, Redis) and apps (example using Docker Compose):

```bash
docker-compose up --build
pnpm -w turbo run dev
```

3. Backend API runs on `http://localhost:4000` and frontend on `http://localhost:3000` by default (see `docs/steps.md` for environment variables and detailed steps).

## Environment (important)

- `OPENAI_API_KEY` or `GEMINI_API_KEY` — LLM provider key
- `DATABASE_URL` — Postgres connection string
- `AUTH_SECRET` — session/auth secret

## Contributing

- See `docs/steps.md` for project status, development workflow, and testing guidance. Open issues or PRs with clear descriptions and small, focused changes.

## License

- MIT — see `LICENSE` (if present) or add a license file to publish.

For more detailed setup and development tasks, consult `docs/steps.md`.
