# HackScore-AI API Reference

**Base URL:** `http://localhost:4000`

---

## Authentication

All `/api/chat` and `/api/upload` endpoints require authentication.

### Get Current Session
```http
GET /api/auth/session
```

**Response:**
```json
{
  "user": {
    "id": "string",
    "email": "string",
    "authProvider": "string",
    "createdAt": "date"
  }
}
```

### Google OAuth
```http
GET /api/auth/google
```
Redirects to Google OAuth consent screen.

### Logout
```http
POST /api/auth/logout
```

---

## Chat Sessions

### Create Chat Session
```http
POST /api/chat
```

**Request Body:**
```json
{
  "title": "string"
}
```

**Response:** `201 Created`
```json
{
  "id": "string",
  "userId": "string",
  "title": "string",
  "status": "evaluating",
  "finalScore": null,
  "verdict": null,
  "createdAt": "date"
}
```

---

### List User's Chat Sessions
```http
GET /api/chat
```

**Response:** `200 OK`
```json
[
  {
    "id": "string",
    "userId": "string",
    "title": "string",
    "status": "evaluating | completed",
    "finalScore": "number | null",
    "verdict": "string | null",
    "createdAt": "date"
  }
]
```

---

### Get Chat Session Details
```http
GET /api/chat/:id
```

**Response:** `200 OK`
```json
{
  "id": "string",
  "userId": "string",
  "title": "string",
  "status": "evaluating | completed",
  "finalScore": "number | null",
  "verdict": "string | null",
  "createdAt": "date",
  "messages": [
    {
      "id": "string",
      "chatSessionId": "string",
      "role": "user | agent",
      "subtype": "submission | rubric_score | final_verdict | system",
      "content": "json",
      "createdAt": "date"
    }
  ],
  "uploadedFiles": [
    {
      "id": "string",
      "chatSessionId": "string",
      "filename": "string",
      "mimeType": "string",
      "storageUrl": "string",
      "extractedText": "string",
      "createdAt": "date"
    }
  ]
}
```

---

### Delete Chat Session
```http
DELETE /api/chat/:id
```

**Response:** `204 No Content`

**Note:** Cascades to delete all messages and files.

---

## File Uploads

### Upload Files
```http
POST /api/upload
```

**Request:** `multipart/form-data`
- `chatSessionId`: string (body)
- `files`: files[] (up to 3 files)

**Constraints:**
- Max 5MB per file
- Max 3 files per session
- Allowed types: `.txt`, `.md`, `.pdf`

**Response:** `201 Created`
```json
{
  "message": "Files uploaded successfully",
  "files": [
    {
      "id": "string",
      "chatSessionId": "string",
      "filename": "string",
      "mimeType": "string",
      "storageUrl": "string",
      "extractedText": "string",
      "createdAt": "date"
    }
  ]
}
```

---

### Get Session Files
```http
GET /api/upload/:chatSessionId
```

**Response:** `200 OK`
```json
[
  {
    "id": "string",
    "chatSessionId": "string",
    "filename": "string",
    "mimeType": "string",
    "storageUrl": "string",
    "extractedText": "string",
    "createdAt": "date"
  }
]
```

---

### Delete File
```http
DELETE /api/upload/:fileId
```

**Response:** `204 No Content`

---

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error Type",
  "message": "Descriptive error message",
  "statusCode": 400
}
```

### Common Error Codes

- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Not authenticated
- `404 Not Found` - Resource not found or no access
- `500 Internal Server Error` - Server error

---

## Examples

### Create and Upload to Chat Session

```bash
# 1. Authenticate (browser-based OAuth flow)
curl http://localhost:4000/api/auth/google

# 2. Create chat session (with session cookie)
curl -X POST http://localhost:4000/api/chat \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"title": "My Awesome Hackathon Project"}'

# 3. Upload files
curl -X POST http://localhost:4000/api/upload \
  -b cookies.txt \
  -F "chatSessionId=<session-id>" \
  -F "files=@README.md" \
  -F "files=@docs.txt"

# 4. Get chat with all data
curl http://localhost:4000/api/chat/<session-id> \
  -b cookies.txt
```

---

## Rate Limits

Not yet implemented. Will be added before production deployment.

---

## Versioning

Current version: `v1` (implicit, no version in URL yet)

Future versions may use `/api/v2/` prefix if breaking changes are needed.
