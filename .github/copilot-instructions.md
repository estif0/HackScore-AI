# HackScore-AI - Copilot Context File

**Meta-Understanding Document for AI Assistants**  
Last Updated: January 23, 2026

---

## Purpose of This File

This file provides **comprehensive context** about the HackScore-AI project so that:

- New chat sessions have full project understanding
- Development tasks maintain consistency
- Project constraints and philosophy are respected
- Progress tracking is integrated into workflows

**Always reference [steps.md](../docs/steps.md) before starting any task to check progress and update task completion.**

---

## Project Identity

**HackScore-AI** is a real-time AI judging system for hackathon pitches that simulates a real judging panel using:

- Multi-agent AI evaluation via LangGraph
- Fixed, transparent judging rubric
- Real-time streaming feedback via SSE
- Persistent chat-based evaluation history

**Core Goal:** Help hackathon teams get structured, rubric-driven feedback early enough to iterate before demo day.

---

## Design Philosophy (Non-Negotiable)

1. **Reliability over complexity** - Simple, proven solutions only
2. **Transparency over black-box scoring** - Users see exactly how they're scored
3. **Persistence over one-off responses** - Every evaluation is saved and replayable
4. **Demo clarity over feature breadth** - Build for judges to understand, not feature lists

---

## Critical Architectural Decisions

### Tech Stack (Fixed)

**Frontend:**

- Next.js (React framework)
- Tailwind CSS v4
- shadcn/ui components
- TypeScript

**Backend:**

- Node.js + Express
- TypeScript
- LangGraph for agent orchestration
- OpenAI or Gemini for LLM
- PostgreSQL or similar SQL database
- Prisma/Drizzle ORM

**Infrastructure:**

- pnpm workspace (monorepo)
- Turborepo for build orchestration
- Docker Compose for local development

### Monorepo Structure

```
apps/
  web/          # Next.js frontend
  api/          # Express backend
packages/
  shared/       # Shared types and utilities
  ui/           # shadcn/ui components
  typescript-config/
  eslint-config/
```

---

## Data Model (Authoritative Schema)

### User

```typescript
{
	id: string; // from auth provider
	email: string;
	authProvider: string;
	createdAt: Date;
}
```

### ChatSession

```typescript
{
	id: string;
	userId: string; // FK → User.id
	title: string;
	status: "evaluating" | "completed";
	finalScore: number | null;
	verdict: string | null;
	createdAt: Date;
}
```

### Message

```typescript
{
	id: string;
	chatSessionId: string; // FK → ChatSession.id
	role: "user" | "agent";
	subtype: "submission" | "rubric_score" | "final_verdict" | "system";
	content: JSON; // flexible structure
	createdAt: Date;
}
```

### UploadedFile

```typescript
{
	id: string;
	chatSessionId: string; // FK → ChatSession.id
	filename: string;
	mimeType: string;
	storageUrl: string;
	extractedText: string;
	createdAt: Date;
}
```

### SubmissionContext (Not stored, runtime only)

```typescript
{
  descriptionText: string
  readmeText?: string
  uploadedDocsText: string[]
  codeSnippetsText?: string
}
```

---

## Judging Rubric (Fixed Knowledge Base)

**5 Categories** - Each scored 1-10 with 2-3 sentence explanation:

1. **Innovation** - Originality and novelty
2. **Technical Complexity** - Engineering depth
3. **Practical Impact** - Real-world usefulness
4. **Clarity & Presentation** - How well the idea is explained
5. **Feasibility** - Can this realistically be built?

**Final Score:** Simple average of 5 categories

**Verdict Assignment:**

- **8.0-10.0:** "Strong Candidate"
- **5.0-7.9:** "Promising but Needs Work"
- **1.0-4.9:** "Not Hackathon-Ready"

The rubric is stored as static text in `apps/api/src/knowledge/rubric.txt` and retrieved via simple RAG (no embeddings).

---

## LangGraph Agent System

### Agent DAG (Directed Acyclic Graph)

```
START
  ↓
IngestSubmission      # Parse and normalize input
  ↓
RetrieveRubric        # Load judging criteria
  ↓
EvaluateCategories    # 5 parallel agents
  ├─ Innovation
  ├─ Technical Complexity
  ├─ Practical Impact
  ├─ Clarity & Presentation
  └─ Feasibility
  ↓
AggregateResults      # Calculate final score + verdict
  ↓
END
```

### Agent Roles

1. **Submission Ingest Agent**
    - Input: SubmissionContext
    - Output: Structured summary (problem, solution, users, tech stack)

2. **Rubric Retrieval Agent**
    - Input: None
    - Output: Rubric text injected into prompts

3. **Category Evaluation Agents (5 parallel)**
    - Input: Submission summary + Rubric
    - Output: Score (1-10) + Reasoning (2-3 sentences)

4. **Aggregation Agent**
    - Input: All 5 category scores
    - Output: Final score + Verdict + Summary

---

## Real-Time Streaming (SSE)

### SSE Events (Type Definitions)

```typescript
type SSEEvent =
	| { type: "analysis_started" }
	| {
			type: "category_score";
			category: string;
			score: number;
			reasoning: string;
	  }
	| {
			type: "final_verdict";
			finalScore: number;
			verdict: string;
			summary: string;
	  }
	| { type: "evaluation_complete" };
```

### Persistence Strategy

**Critical Rule:** Every SSE event is **written to the database** as a Message before being sent to the client.

**Why:** This ensures evaluations can be replayed exactly as they appeared, even if the connection drops.

### Replay Logic

- **Never re-run evaluation** on replay
- Load messages from database in chronological order
- Render them in the same format as live streaming
- Mark chat as read-only

---

## Authentication Requirements

**Security-Correct Approach:**

- Use passwordless authentication (email magic link) OR OAuth (Google/GitHub)
- Delegate password/session management to auth provider (NextAuth.js or Clerk)
- Store only `userId`, `email`, `authProvider` in our database
- No custom password handling

**Auth Middleware:**

- Protect all `/api/*` routes except public auth endpoints
- Extract user from session token
- Attach `req.user` to all authenticated requests

---

## API Endpoints (Core)

### Authentication

- `POST /api/auth/login` - Initiate auth
- `POST /api/auth/callback` - Handle provider callback
- `GET /api/auth/session` - Get current user

### Chat Management

- `POST /api/chat` - Create new evaluation chat
- `GET /api/chat/:id` - Get chat details
- `GET /api/chat` - List user's chats

### Evaluation

- `GET /api/evaluate/stream` - SSE endpoint for live evaluation
- `POST /api/upload` - Upload files for evaluation

### History

- `GET /api/history/:chatId` - Replay past evaluation

---

## File Upload Constraints

**Hard Limits:**

- Max 3 files per chat session
- Max 5MB per file
- Supported types: `.txt`, `.md`, optionally `.pdf`

**Processing Flow:**

1. User uploads files via `POST /api/upload`
2. Files stored (local filesystem or cloud storage)
3. Text extracted and stored in `UploadedFile.extractedText`
4. On evaluation, extracted text merged into `SubmissionContext.uploadedDocsText[]`

---

## User Experience Flow

1. User logs in (passwordless)
2. User clicks "New Evaluation"
3. User fills out:
    - Project description (textarea)
    - README (textarea or upload)
    - Optional: Upload docs (max 3 files)
    - Optional: Code snippets (textarea)
4. User clicks "Submit"
5. Frontend opens SSE connection to `/api/evaluate/stream`
6. Backend assembles SubmissionContext
7. LangGraph processes evaluation
8. SSE events stream to frontend:
    - "Analysis started" → show spinner
    - Category scores → display cards as they arrive
    - Final verdict → show result banner
9. Chat marked as "completed"
10. User can view in history sidebar

**Replay:**

- Click any completed chat
- Messages load from database
- No re-evaluation occurs
- UI renders same score cards

---

## MVP Scope (What We Build)

### Included

✅ Passwordless authentication  
✅ Chat-based UI  
✅ File upload (3 max)  
✅ LangGraph multi-agent evaluation  
✅ Fixed rubric via RAG  
✅ Real-time SSE streaming  
✅ Persistent chat history  
✅ Replay past evaluations  
✅ 5-category scoring (1-10 each)

### Explicitly NOT Included

❌ User-defined rubrics  
❌ Editing past submissions  
❌ Collaborative judging  
❌ Role-based access control  
❌ Analytics dashboards  
❌ Multi-language support

---

## Development Workflow

### Before Starting Any Task

1. **Read [steps.md](../docs/steps.md)** to understand current progress
2. Check which phase and tasks are in progress
3. Identify dependencies (e.g., can't build SSE without API endpoints)
4. Update task status when starting work
5. **Mark tasks complete** when done
6. Add notes/blockers to steps.md if needed

### Testing Strategy

- **Unit tests** for agents and API functions
- **Integration tests** for evaluation flow
- **Manual testing** for UX flows
- Test criteria defined in each phase of steps.md

### Code Quality Standards

- TypeScript strict mode enabled
- ESLint configured (use shared configs)
- Prefer explicit types over `any`
- Add JSDoc comments for complex functions
- Keep functions small and focused

---

## Environment Variables (Required)

```bash
# AI Provider
OPENAI_API_KEY=          # or GEMINI_API_KEY

# Database
DATABASE_URL=

# Authentication
AUTH_SECRET=
AUTH_PROVIDER_ID=        # Google/GitHub OAuth client ID
AUTH_PROVIDER_SECRET=

# App
BASE_URL=                # e.g., http://localhost:3000
NODE_ENV=development

# File Storage (if using cloud)
STORAGE_PROVIDER=        # local, s3, cloudinary
STORAGE_BUCKET=
STORAGE_ACCESS_KEY=
```

---

## Common Pitfalls to Avoid

### 1. Streaming Without Persistence

❌ Don't only stream SSE events  
✅ Write every event to database first, then stream

### 2. Re-Running Evaluations on Replay

❌ Don't call LangGraph on chat history view  
✅ Load messages from database and render them

### 3. Editing SubmissionContext After Creation

❌ Don't modify user input after assembly  
✅ SubmissionContext is immutable once created

### 4. Allowing Unbounded File Uploads

❌ Don't let users upload unlimited files  
✅ Enforce 3-file, 5MB-per-file limits

### 5. Hardcoding Rubric in Code

❌ Don't embed rubric in agent prompts  
✅ Load from `rubric.txt` via retrieval agent

### 6. Skipping Task Updates

❌ Don't implement features without updating steps.md  
✅ Check off tasks as you complete them

---

## Debugging Guide

### LangGraph Issues

- Check OpenAI/Gemini API key is valid
- Verify token limits aren't exceeded
- Inspect agent outputs in logs
- Test each agent independently

### SSE Connection Drops

- Check CORS configuration
- Verify SSE headers are correct
- Test with curl/Postman first
- Add reconnection logic in frontend

### Database Errors

- Check foreign key constraints
- Verify migrations are up to date
- Inspect SQL logs for errors
- Test queries in isolation

### Authentication Failures

- Verify auth provider credentials
- Check session token expiration
- Test with provider's debug tools
- Inspect callback URL configuration

---

## Deployment Checklist

Before deploying to production:

- [ ] All environment variables set
- [ ] Database migrations applied
- [ ] File storage configured
- [ ] CORS configured for production domain
- [ ] Error tracking enabled (Sentry/LogRocket)
- [ ] Rate limiting added to API
- [ ] Health check endpoint created
- [ ] Demo user account created
- [ ] Sample projects prepared for demo

---

## Communication with Users

When working with users on HackScore-AI:

1. **Check steps.md first** - Always know where the project stands
2. **Update progress** - Mark tasks complete as you work
3. **Reference this doc** - If requirements conflict, this doc is source of truth
4. **Ask about blockers** - If unclear, ask rather than assume
5. **Keep scope tight** - Push back on non-MVP features politely
6. **Explain trade-offs** - Help users understand why constraints exist

---

## Quick Reference Links

- **Project Overview:** [project-overview.md](../docs/project-overview.md) (detailed spec)
- **Task Tracker:** [steps.md](../docs/steps.md) (update this regularly!)
- **Monorepo Root:** `/home/voldi/Projects/web-dev/fullstack/HackScore-AI/`

---

## Version History

- **v1.0** (Jan 23, 2026) - Initial context document created
- **v1.1** - [Add updates here as project evolves]

---

**Remember:** This project is designed to be demo'd to hackathon judges. Every decision should be explainable, transparent, and reliable. When in doubt, choose simplicity over cleverness.
