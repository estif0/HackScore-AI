# HackScore-AI API

Backend API server for HackScore-AI.

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express
- **AI:** LangGraph + OpenAI/Gemini
- **Database:** PostgreSQL (via Prisma/Drizzle)

## Development

```bash
# Install dependencies (from root)
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

The API server runs on **http://localhost:4000** by default.

### API Documentation

Interactive API documentation is available via Swagger:

**Swagger UI:** http://localhost:4000/api-docs

**OpenAPI Spec:** http://localhost:4000/api-docs.json

See [/docs/swagger-guide.md](../../docs/swagger-guide.md) for detailed testing instructions.

## Environment Variables

See `.env.example` in the root directory for required environment variables.

## API Endpoints

### Authentication
- `POST /api/auth/login` - Initiate authentication
- `POST /api/auth/callback` - Handle auth callback
- `GET /api/auth/session` - Get current session

### Chat Management
- `POST /api/chat` - Create new chat session
- `GET /api/chat/:id` - Get chat session details
- `GET /api/chat` - List user's chat sessions

### Evaluation
- `GET /api/evaluate/stream` - SSE endpoint for live evaluation
- `POST /api/upload` - Upload files for evaluation

### History
- `GET /api/history/:chatId` - Replay past evaluation
