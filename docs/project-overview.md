# HackScore-AI

**Real-Time AI Judging for Hackathon Pitches**

---

## 1. Project Purpose & Context

### Problem Statement

Hackathon judging is:

* Time-constrained
* Inconsistent across judges
* Difficult to iterate on before demo day

Teams rarely get structured, rubric-driven feedback early enough to improve their ideas.

---

### Solution

**HackScore-AI** is a chat-based AI judging system that simulates a **real hackathon judging panel** using:

* A fixed, transparent judging rubric
* Multiple AI evaluation agents
* Real-time reasoning and scoring
* Persistent evaluation history

Users submit a project idea exactly like they would to judges — description, README, documentation, and optional code — and receive structured, judge-style feedback.

---

### Design Philosophy

* **Reliability over complexity**
* **Transparency over black-box scoring**
* **Persistence over one-off responses**
* **Demo clarity over feature breadth**

---

## 2. Core User Experience

### High-Level Flow

1. User authenticates (passwordless)
2. User creates a new **evaluation chat**
3. User submits:

   * Project description (text)
   * README (text or file)
   * Documentation files (upload)
   * Optional code snippets (text)
4. HackScore-AI:

   * Parses the submission
   * Retrieves the judging rubric
   * Scores each category independently
   * Streams results live
5. Final verdict is produced and stored
6. User can replay any past evaluation

---

### Key UX Principles

* Every chat = **one project idea**
* Chats are **read-only after completion**
* Users never lose evaluations
* Streaming creates judge-like suspense

---

## 3. MVP Feature Set (Hackathon-Safe)

### Included (Must Build)

* Email magic-link or OAuth authentication
* Chat-style UI
* Project submission via text + file upload
* LangGraph-orchestrated evaluation
* Fixed rubric retrieved via RAG
* Per-category numeric scoring (1–10)
* Short reasoning summaries (not chain-of-thought)
* Real-time streaming via SSE
* Persistent chat history + replay

---

### Explicit Non-Goals

* Role-based access control
* Collaborative judging
* Editing past submissions
* Advanced analytics dashboards
* User-defined rubrics

---

## 4. Judging Rubric (Hardcoded Knowledge Base)

The rubric is **static, version-controlled, and transparent**.

### Categories (Minimum 5)

| Category               | Description                      |
| ---------------------- | -------------------------------- |
| Innovation             | Originality and novelty          |
| Technical Complexity   | Engineering depth                |
| Practical Impact       | Real-world usefulness            |
| Clarity & Presentation | How well the idea is explained   |
| Feasibility            | Can this realistically be built? |

---

### Scoring Rules

* Each category scored **1–10**
* Each score includes:

  * Numeric value
  * 2–3 sentence explanation
* Final score:

  * Simple average (default)
* Verdict:

  * `Strong Candidate`
  * `Promising but Needs Work`
  * `Not Hackathon-Ready`

---

### RAG Usage

* Rubric stored as static text
* Retrieved at runtime
* Injected into agent prompts
* No embeddings required

This demonstrates **RAG fundamentals without complexity**.

---

## 5. Authentication Model (Security-Correct)

### Auth Strategy

* Passwordless authentication:

  * Email magic link **or**
  * OAuth provider
* Auth provider manages:

  * Passwords
  * Sessions
  * Tokens

### Why This Matters

* No password handling in app
* Secure by default
* Judges recognize this as best practice

---

### User Data Model

```ts
User {
  id: string                // from auth provider
  email: string
  authProvider: string
  createdAt: Date
}
```

---

## 6. Data Model (Authoritative)

### Relationships

* One **User** → many **ChatSessions**
* One **ChatSession** → many **Messages**
* One **ChatSession** → many **UploadedFiles**

---

### ChatSession

```ts
ChatSession {
  id: string
  userId: string            // FK → User.id
  title: string
  status: "evaluating" | "completed"
  finalScore: number | null
  verdict: string | null
  createdAt: Date
}
```

---

### Message

```ts
Message {
  id: string
  chatSessionId: string     // FK → ChatSession.id
  role: "user" | "agent"
  subtype:
    | "submission"
    | "rubric_score"
    | "final_verdict"
    | "system"
  content: JSON
  createdAt: Date
}
```

Messages are:

* Persisted **during streaming**
* Replayed verbatim
* Never edited

---

### UploadedFile

```ts
UploadedFile {
  id: string
  chatSessionId: string     // FK → ChatSession.id
  filename: string
  mimeType: string
  storageUrl: string
  extractedText: string
  createdAt: Date
}
```

---

## 7. Submission Context Assembly (Critical Concept)

LangGraph **never sees raw UI inputs or files**.

Everything is merged into one object:

```ts
SubmissionContext = {
  descriptionText: string
  readmeText?: string
  uploadedDocsText: string[]
  codeSnippetsText?: string
}
```

This:

* Simplifies prompts
* Controls token usage
* Makes agent behavior deterministic

---

## 8. LangGraph Architecture

### Why LangGraph

* Explicit reasoning graph
* Parallel evaluation
* Replayable state
* Judge-friendly explanation

---

### Agent Responsibilities

#### 1. Submission Ingest Agent

* Normalizes SubmissionContext
* Extracts:

  * Problem
  * Solution
  * Target users
  * Tech stack
* Emits structured summary

---

#### 2. Rubric Retrieval Agent (RAG)

* Loads rubric text
* Injects scoring rules
* Ensures consistency

---

#### 3. Category Evaluation Agents (Parallel)

* One agent per rubric category
* Inputs:

  * Submission summary
  * Rubric rules
* Outputs:

  * Score (1–10)
  * Short reasoning summary
* Emits SSE updates immediately

---

#### 4. Aggregation Agent

* Computes final score
* Assigns verdict
* Produces final explanation

---

## 9. LangGraph DAG

```
START
  ↓
IngestSubmission
  ↓
RetrieveRubric
  ↓
EvaluateCategories (parallel)
  ├─ Innovation
  ├─ Technical Complexity
  ├─ Practical Impact
  ├─ Clarity
  └─ Feasibility
  ↓
AggregateResults
  ↓
END
```

---

## 10. Real-Time Streaming (SSE)

### Why SSE

* Simple
* Reliable
* Perfect for unidirectional updates

---

### SSE Event Types

```ts
type SSEEvent =
  | { type: "analysis_started" }
  | { type: "category_score", category, score, reasoning }
  | { type: "final_verdict", finalScore, verdict, summary }
  | { type: "evaluation_complete" }
```

---

### Persistence Strategy

* Each SSE event:

  * Written to database
  * Sent to client
* Replay = DB render only (no re-evaluation)

---

## 11. Frontend Architecture

### Stack

* React
* shadcn/ui
* Tailwind CSS v4

---

### Features

* Authentication flow
* Chat session sidebar
* Message-based evaluation view
* Live score cards
* File upload with status indicators
* Replay past evaluations

---

## 12. Backend Architecture

### Stack

* TypeScript
* Express
* LangGraph
* OpenAI or Gemini
* SQL or serverless DB

---

### Key Endpoints

* `POST /chat`
* `POST /upload`
* `GET /evaluate/stream` (SSE)
* `GET /history`

---

## 13. Monorepo & Tooling

### Structure

```
apps/
  web/
  api/
packages/
  shared/
```

### Tooling

* pnpm only
* Turborepo
* Docker Compose for demo

---

## 14. Deployment Strategy

### Goals

* Fast
* Stable
* Demo-proof

### Environment Variables

```
OPENAI_API_KEY
DATABASE_URL
AUTH_SECRET
BASE_URL
```

---

## 15. Judge-Facing Explanation

HackScore-AI mirrors real hackathon judging:

* Multiple judges (agents)
* Fixed rubric
* Independent scoring
* Final consensus

Persistence allows teams to **iterate intelligently**, not guess.

---

## 16. Final Constraints & Guardrails

* Max 3 uploaded files per chat
* Token limits enforced
* No prompt editing by users
* Read-only history
