# Swagger API Documentation Guide

**HackScore-AI Interactive API Documentation**

---

## Quick Start

### Accessing Swagger UI

1. **Start the API server:**
   ```bash
   cd apps/api
   pnpm dev
   ```

2. **Open Swagger UI in your browser:**
   ```
   http://localhost:4000/api-docs
   ```

3. **Download OpenAPI JSON spec:**
   ```
   http://localhost:4000/api-docs.json
   ```

---

## What is Swagger?

Swagger provides:

- **Interactive API Documentation** - Browse all endpoints with request/response examples
- **Try It Out** - Test endpoints directly from the browser
- **Schema Validation** - See exact data structures and validation rules
- **Authentication Support** - Test authenticated endpoints with session cookies

---

## Using Swagger UI

### Navigating the Interface

1. **Sections (Tags):**
   - Authentication - Login, logout, session management
   - Chat Sessions - Create and manage evaluation sessions
   - Evaluation - Stream AI evaluation results
   - File Upload - Upload and manage files
   - Health - System health checks

2. **Endpoint Details:**
   - HTTP method and path
   - Description and parameters
   - Request body schema
   - Response codes and examples

### Testing Endpoints

#### 1. Health Check (No Auth Required)

```
GET /health
```

1. Click on **Health** section
2. Click **GET /health**
3. Click **Try it out**
4. Click **Execute**
5. View response below

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-23T12:00:00.000Z"
}
```

---

#### 2. Authentication Flow

##### Option A: Magic Link (Demo - Auto Login)

```
POST /api/auth/magic-link
```

1. Click **POST /api/auth/magic-link**
2. Click **Try it out**
3. Edit request body:
   ```json
   {
     "email": "test@example.com"
   }
   ```
4. Click **Execute**
5. Check response - you're now logged in!

**Note:** This is a simplified demo implementation that auto-logs you in. In production, it would send an actual magic link email.

##### Option B: Google OAuth

```
GET /api/auth/google
```

1. Click **GET /api/auth/google**
2. Click **Try it out**
3. Click **Execute**
4. Browser will redirect to Google OAuth flow
5. After authorization, you'll be redirected back with a session cookie

##### Check Current Session

```
GET /api/auth/session
```

After logging in, verify your session:

1. Click **GET /api/auth/session**
2. Click **Try it out**
3. Click **Execute**

**Expected Response (if logged in):**
```json
{
  "user": {
    "id": "cm75g4h7b0000ux7n8b5e2k3l",
    "email": "test@example.com",
    "authProvider": "email",
    "createdAt": "2026-01-23T12:00:00.000Z"
  }
}
```

---

#### 3. Create a Chat Session

```
POST /api/chat
```

**Requires:** Authentication

1. Click **POST /api/chat**
2. Click **Try it out**
3. Edit request body:
   ```json
   {
     "title": "AI Recipe Generator Evaluation"
   }
   ```
4. Click **Execute**

**Expected Response:**
```json
{
  "id": "cm75g4h7b0001ux7n8b5e2k3m",
  "userId": "cm75g4h7b0000ux7n8b5e2k3l",
  "title": "AI Recipe Generator Evaluation",
  "status": "evaluating",
  "finalScore": null,
  "verdict": null,
  "createdAt": "2026-01-23T12:00:00.000Z"
}
```

**Save the `id` - you'll need it for subsequent requests!**

---

#### 4. Upload Files

```
POST /api/upload
```

**Requires:** Authentication, Chat Session ID

1. Click **POST /api/upload**
2. Click **Try it out**
3. Enter `chatSessionId` from previous step
4. Click **Choose Files** under `files` parameter
5. Select up to 3 files (.txt, .md, or .pdf)
6. Click **Execute**

**Constraints:**
- Max 3 files per session
- Max 5MB per file
- Supported types: `.txt`, `.md`, `.pdf`

**Expected Response:**
```json
{
  "message": "Successfully uploaded 2 file(s)",
  "files": [
    {
      "id": "file_id_1",
      "chatSessionId": "cm75g4h7b0001ux7n8b5e2k3m",
      "filename": "README.md",
      "mimeType": "text/markdown",
      "extractedText": "# Recipe Generator\n\n...",
      "wordCount": 450,
      "characterCount": 2500,
      "createdAt": "2026-01-23T12:00:00.000Z"
    }
  ]
}
```

---

#### 5. Create Submission

```
POST /api/chat/{id}/submission
```

**Requires:** Authentication, Chat Session ID

1. Click **POST /api/chat/{id}/submission**
2. Click **Try it out**
3. Enter chat session `id` in path parameter
4. Edit request body:
   ```json
   {
     "descriptionText": "An AI-powered recipe generator that creates personalized meal plans based on dietary restrictions and available ingredients. Uses machine learning to suggest creative combinations.",
     "readmeText": "# Recipe Generator\n\nBuilt with React, TensorFlow, and Node.js\n\n## Features\n- Dietary restriction filtering\n- Ingredient availability checking\n- Nutritional analysis",
     "codeSnippetsText": "const generateRecipe = async (ingredients, restrictions) => {\n  const model = await loadModel();\n  return model.predict(ingredients, restrictions);\n};"
   }
   ```
5. Click **Execute**

**Note:** Uploaded files are automatically integrated into the submission context.

**Expected Response:**
```json
{
  "message": {
    "id": "message_id",
    "chatSessionId": "cm75g4h7b0001ux7n8b5e2k3m",
    "role": "user",
    "subtype": "submission",
    "content": { ... },
    "createdAt": "2026-01-23T12:00:00.000Z"
  },
  "submissionContext": {
    "descriptionText": "An AI-powered recipe generator...",
    "readmeText": "# Recipe Generator...",
    "uploadedDocsText": ["extracted text from files..."],
    "codeSnippetsText": "const generateRecipe = ..."
  }
}
```

---

#### 6. Stream Evaluation (SSE)

```
GET /api/evaluate/stream?chatSessionId={id}
```

**Requires:** Authentication, Submission Created

**⚠️ Note:** Swagger UI doesn't display Server-Sent Events (SSE) well. Use one of these methods instead:

##### Option A: cURL (Recommended)

```bash
curl -N -H "Cookie: hackscore.sid=YOUR_SESSION_COOKIE" \
  "http://localhost:4000/api/evaluate/stream?chatSessionId=YOUR_CHAT_ID"
```

##### Option B: Browser EventSource

Open browser console and run:

```javascript
const eventSource = new EventSource('http://localhost:4000/api/evaluate/stream?chatSessionId=YOUR_CHAT_ID');

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Event:', data);
};

eventSource.onerror = (error) => {
  console.error('SSE Error:', error);
  eventSource.close();
};
```

##### Option C: Postman/Thunder Client

Use an API client that supports SSE streaming.

**Event Stream Example:**

```
data: {"type":"connected"}

data: {"type":"analysis_started"}

data: {"type":"category_score","category":"Innovation","score":8,"reasoning":"The AI-powered recipe generation shows strong originality in combining dietary analysis with ingredient availability. This is a novel approach to meal planning."}

data: {"type":"category_score","category":"Technical Complexity","score":7,"reasoning":"Demonstrates solid engineering with TensorFlow integration and React frontend. Could benefit from more advanced ML techniques."}

data: {"type":"category_score","category":"Practical Impact","score":9,"reasoning":"Addresses a real problem many people face daily. Strong potential for widespread adoption."}

data: {"type":"category_score","category":"Clarity & Presentation","score":8,"reasoning":"Project description is clear and well-structured. Technical implementation is well-explained."}

data: {"type":"category_score","category":"Feasibility","score":7,"reasoning":"Realistically achievable within hackathon timeframe. May need refinement for production."}

data: {"type":"final_verdict","finalScore":7.8,"verdict":"Strong Candidate","summary":"This project demonstrates strong innovation and practical value. The combination of AI and nutrition planning is compelling. Technical execution is solid with room for enhancement."}

data: {"type":"evaluation_complete"}
```

---

#### 7. View Chat History

```
GET /api/chat/{id}
```

**Requires:** Authentication

1. Click **GET /api/chat/{id}**
2. Click **Try it out**
3. Enter chat session `id`
4. Click **Execute**

**Expected Response:**
```json
{
  "id": "cm75g4h7b0001ux7n8b5e2k3m",
  "userId": "cm75g4h7b0000ux7n8b5e2k3l",
  "title": "AI Recipe Generator Evaluation",
  "status": "completed",
  "finalScore": 7.8,
  "verdict": "Strong Candidate",
  "createdAt": "2026-01-23T12:00:00.000Z",
  "messages": [
    {
      "id": "msg_1",
      "role": "user",
      "subtype": "submission",
      "content": { ... },
      "createdAt": "2026-01-23T12:00:00.000Z"
    },
    {
      "id": "msg_2",
      "role": "agent",
      "subtype": "rubric_score",
      "content": {
        "category": "Innovation",
        "score": 8,
        "reasoning": "..."
      },
      "createdAt": "2026-01-23T12:00:05.000Z"
    }
  ],
  "files": [
    {
      "id": "file_1",
      "filename": "README.md",
      "mimeType": "text/markdown",
      "extractedText": "...",
      "createdAt": "2026-01-23T12:00:00.000Z"
    }
  ]
}
```

---

#### 8. List All Chat Sessions

```
GET /api/chat
```

**Requires:** Authentication

1. Click **GET /api/chat**
2. Click **Try it out**
3. Click **Execute**

**Expected Response:**
```json
[
  {
    "id": "cm75g4h7b0001ux7n8b5e2k3m",
    "userId": "cm75g4h7b0000ux7n8b5e2k3l",
    "title": "AI Recipe Generator Evaluation",
    "status": "completed",
    "finalScore": 7.8,
    "verdict": "Strong Candidate",
    "createdAt": "2026-01-23T12:00:00.000Z"
  },
  {
    "id": "cm75g4h7b0002ux7n8b5e2k3n",
    "title": "Smart Parking System",
    "status": "evaluating",
    "finalScore": null,
    "verdict": null,
    "createdAt": "2026-01-23T13:00:00.000Z"
  }
]
```

---

#### 9. Delete Chat Session

```
DELETE /api/chat/{id}
```

**Requires:** Authentication

1. Click **DELETE /api/chat/{id}**
2. Click **Try it out**
3. Enter chat session `id`
4. Click **Execute**

**Expected Response:**
- Status: `204 No Content`
- Body: (empty)

---

## Complete Testing Workflow

Here's a step-by-step guide to test the entire system:

### 1. Authenticate
```
POST /api/auth/magic-link
Body: { "email": "test@example.com" }
```

### 2. Verify Session
```
GET /api/auth/session
```

### 3. Create Chat Session
```
POST /api/chat
Body: { "title": "My Project Evaluation" }
```
**Save the returned `id`**

### 4. Upload Files (Optional)
```
POST /api/upload
Form Data:
  - chatSessionId: <chat_id>
  - files: [file1.txt, file2.md]
```

### 5. Create Submission
```
POST /api/chat/{id}/submission
Body: {
  "descriptionText": "My project description...",
  "readmeText": "# My Project\n\n...",
  "codeSnippetsText": "const myCode = () => {...}"
}
```

### 6. Start Evaluation (Use cURL or Browser)
```bash
curl -N -H "Cookie: hackscore.sid=<session_cookie>" \
  "http://localhost:4000/api/evaluate/stream?chatSessionId=<chat_id>"
```

### 7. View Results
```
GET /api/chat/{id}
```

### 8. List All Sessions
```
GET /api/chat
```

### 9. Clean Up
```
DELETE /api/chat/{id}
```

### 10. Logout
```
POST /api/auth/logout
```

---

## Response Codes Reference

| Code | Meaning               | Description                         |
| ---- | --------------------- | ----------------------------------- |
| 200  | OK                    | Request succeeded                   |
| 201  | Created               | Resource created successfully       |
| 204  | No Content            | Request succeeded, no body returned |
| 400  | Bad Request           | Invalid input or validation error   |
| 401  | Unauthorized          | Not authenticated                   |
| 403  | Forbidden             | Authenticated but no access         |
| 404  | Not Found             | Resource doesn't exist              |
| 422  | Unprocessable Entity  | File processing failed              |
| 500  | Internal Server Error | Server error occurred               |

---

## Data Models

### User
```json
{
  "id": "string",
  "email": "string",
  "authProvider": "google | email",
  "createdAt": "date-time"
}
```

### ChatSession
```json
{
  "id": "string",
  "userId": "string",
  "title": "string",
  "status": "evaluating | completed",
  "finalScore": "number | null",
  "verdict": "string | null",
  "createdAt": "date-time"
}
```

### Message
```json
{
  "id": "string",
  "chatSessionId": "string",
  "role": "user | agent",
  "subtype": "submission | rubric_score | final_verdict | system",
  "content": "object",
  "createdAt": "date-time"
}
```

### UploadedFile
```json
{
  "id": "string",
  "chatSessionId": "string",
  "filename": "string",
  "mimeType": "string",
  "storageUrl": "string",
  "extractedText": "string",
  "createdAt": "date-time"
}
```

### SubmissionContext
```json
{
  "descriptionText": "string (required)",
  "readmeText": "string (optional)",
  "uploadedDocsText": ["string"] (auto-populated),
  "codeSnippetsText": "string (optional)"
}
```

---

## Troubleshooting

### "Unauthorized" Errors

**Problem:** Getting 401 errors on authenticated endpoints

**Solution:**
1. Make sure you're logged in via `/api/auth/magic-link` or `/api/auth/google`
2. Check session exists: `GET /api/auth/session`
3. Session cookie must be included in requests (Swagger UI handles this automatically)

### SSE Stream Not Working in Swagger

**Problem:** Can't see streaming results in Swagger UI

**Solution:** Swagger UI doesn't display SSE well. Use:
- cURL with `-N` flag (recommended)
- Browser EventSource API
- Postman/Thunder Client with SSE support

### File Upload Fails

**Problem:** File upload returns 400 or 422

**Check:**
- File count ≤ 3 per session
- File size ≤ 5MB each
- File type is `.txt`, `.md`, or `.pdf`
- `chatSessionId` is valid and you own it

### "No submission found" in Evaluation

**Problem:** Evaluation endpoint returns 400 "No submission found"

**Solution:** Create a submission first using `POST /api/chat/{id}/submission` before calling the evaluation endpoint

---

## Tips & Best Practices

### Testing Authenticated Endpoints

1. **Always authenticate first** before testing protected endpoints
2. **Keep the session active** - Swagger maintains cookies automatically
3. **Check ownership** - You can only access resources you own

### File Upload Best Practices

1. **Start with small files** to test functionality
2. **Use descriptive filenames** for better tracking
3. **Test error cases:**
   - Upload more than 3 files
   - Upload files > 5MB
   - Upload unsupported file types

### Evaluation Testing

1. **Create varied submissions** to test different scoring outcomes
2. **Test edge cases:**
   - Very short descriptions
   - Very long descriptions
   - Missing optional fields
3. **Monitor SSE events** to ensure all categories are scored

### Data Cleanup

1. **Delete test chat sessions** after testing: `DELETE /api/chat/{id}`
2. **Use unique titles** to track which sessions are tests
3. **Logout when done** to clear session: `POST /api/auth/logout`

---

## Advanced: Using with External Tools

### Postman

1. Import OpenAPI spec: `http://localhost:4000/api-docs.json`
2. Configure environment with base URL
3. Set up cookie authentication
4. Use collection runner for automated tests

### cURL Scripts

```bash
#!/bin/bash

# Login
SESSION=$(curl -c cookies.txt -s -X POST \
  http://localhost:4000/api/auth/magic-link \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}')

# Create chat
CHAT_ID=$(curl -b cookies.txt -s -X POST \
  http://localhost:4000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"title":"Auto Test"}' | jq -r '.id')

# Create submission
curl -b cookies.txt -s -X POST \
  "http://localhost:4000/api/chat/$CHAT_ID/submission" \
  -H "Content-Type: application/json" \
  -d '{"descriptionText":"Test project description"}'

# Stream evaluation
curl -b cookies.txt -N \
  "http://localhost:4000/api/evaluate/stream?chatSessionId=$CHAT_ID"
```

### Python Client

```python
import requests

session = requests.Session()
base_url = "http://localhost:4000"

# Login
session.post(f"{base_url}/api/auth/magic-link", json={"email": "test@example.com"})

# Create chat
chat = session.post(f"{base_url}/api/chat", json={"title": "Python Test"}).json()
chat_id = chat["id"]

# Create submission
session.post(
    f"{base_url}/api/chat/{chat_id}/submission",
    json={"descriptionText": "Test project"}
)

# Stream evaluation
with session.get(
    f"{base_url}/api/evaluate/stream",
    params={"chatSessionId": chat_id},
    stream=True
) as response:
    for line in response.iter_lines():
        if line.startswith(b"data: "):
            print(line.decode())
```

---

## Production Considerations

When deploying to production:

1. **Update server URLs** in swagger config (`src/config/swagger.ts`)
2. **Secure cookies** - Ensure `secure: true` in production
3. **Rate limiting** - Add rate limits to prevent abuse
4. **CORS configuration** - Restrict origins in production
5. **API versioning** - Consider adding `/api/v1/` prefix
6. **Authentication** - Replace magic link with real email sending

---

## Support & Resources

- **OpenAPI Spec:** http://localhost:4000/api-docs.json
- **Swagger UI:** http://localhost:4000/api-docs
- **API Reference:** [/docs/api-reference.md](./api-reference.md)
- **Project Overview:** [/docs/project-overview.md](./project-overview.md)

---

**Happy Testing! 🚀**

