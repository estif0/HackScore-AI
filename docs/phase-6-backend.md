# Phase 6: Real-Time Streaming (Backend)

Status: **Complete (backend only)**

## Scope
- Implement Server-Sent Events (SSE) endpoint for live evaluation streaming
- Persist every streamed event as a Message before sending to the client
- Update chat session status, final score, and verdict on completion
- Provide testing guidance (cURL) for backend verification
- Frontend integration is **pending** and will be done after frontend reorganization

## Architecture
- Endpoint: `GET /api/evaluate/stream?chatSessionId={id}`
- Technology: Express SSE + LangGraph evaluation pipeline
- Data flow:
  1) Validate authenticated user and chat ownership
  2) Load submission message from DB (subtype: `submission`)
  3) Run LangGraph evaluation
  4) For each SSE event: persist to DB as a Message, then stream to client
  5) Mark chat session completed with final score/verdict

## SSE Event Types (shared contract)
- `analysis_started`
- `category_score` ({ category, score, reasoning })
- `final_verdict` ({ finalScore, verdict, summary })
- `evaluation_complete`

## Persistence Rules
- Before streaming each event, write a Message row:
  - `rubric_score` for `category_score`
  - `final_verdict` for `final_verdict`
  - `system` for other events
- Chat session is updated to `completed` with `finalScore` and `verdict` after the final verdict event

## Files
- Backend route: `apps/api/src/routes/evaluate.ts`
- Message + chat helpers: `apps/api/src/services/database.ts`
- LangGraph orchestration: `apps/api/src/agents/evaluation-graph.ts` and related agents

## Testing (backend only)
1) Start API: `pnpm dev` in `apps/api`
2) Create a chat session (authenticated):
   ```bash
   curl -X POST http://localhost:4000/api/chat \
     -H "Content-Type: application/json" \
     -b "connect.sid=YOUR_SESSION" \
     -d '{"title":"Test Project"}'
   ```
3) Add submission message:
   ```bash
   curl -X POST http://localhost:4000/api/chat/CHAT_ID/messages \
     -H "Content-Type: application/json" \
     -b "connect.sid=YOUR_SESSION" \
     -d '{"role":"user","subtype":"submission","content":{"descriptionText":"...","uploadedDocsText":[]}}'
   ```
4) Stream evaluation via SSE:
   ```bash
   curl -N http://localhost:4000/api/evaluate/stream?chatSessionId=CHAT_ID \
     -b "connect.sid=YOUR_SESSION"
   ```
5) Verify DB messages and chat session status/score

## Current State
- ✅ Backend SSE endpoint implemented and tested with cURL
- ✅ Message persistence for all streamed events
- ✅ Chat status/score updates on completion
- ✅ Documentation and testing steps
- ⏳ Frontend SSE hook and UI wiring pending (will be implemented after frontend reorg)

## Notes for Future Frontend Work
- Build a `useEvaluationStream` hook to consume the SSE endpoint
- Replace simulated streaming in the chat UI with real SSE events
- Surface connection state, retries, and error handling in the UI
- Reuse the shared SSE event contract above
