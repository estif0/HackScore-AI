# Swagger Quick Reference

**HackScore-AI API - Quick Testing Guide**

---

## 🚀 Get Started in 2 Minutes

### 1. Start Server
```bash
cd apps/api && pnpm dev
```

### 2. Open Swagger
```
http://localhost:4000/api-docs
```

---

## 🔥 Quick Test Flow

### Authentication → Create Session → Upload → Submit → Evaluate

```
1. POST /api/auth/magic-link
   Body: { "email": "test@example.com" }
   
2. GET /api/auth/session  
   ✓ Confirm logged in
   
3. POST /api/chat
   Body: { "title": "My Project" }
   📋 Copy returned "id"
   
4. POST /api/upload (optional)
   - chatSessionId: <from step 3>
   - files: [your files]
   
5. POST /api/chat/{id}/submission
   Body: {
     "descriptionText": "Project description..."
   }
   
6. Use cURL for SSE:
   curl -N "http://localhost:4000/api/evaluate/stream?chatSessionId=<id>"
   
7. GET /api/chat/{id}
   ✓ View final results
```

---

## 📝 Essential Endpoints

| Method | Endpoint                    | Auth | Purpose                   |
| ------ | --------------------------- | ---- | ------------------------- |
| POST   | `/api/auth/magic-link`      | ❌    | Login (demo auto-login)   |
| GET    | `/api/auth/session`         | ❌    | Check if logged in        |
| POST   | `/api/chat`                 | ✅    | Create evaluation session |
| GET    | `/api/chat`                 | ✅    | List all sessions         |
| GET    | `/api/chat/{id}`            | ✅    | Get session details       |
| POST   | `/api/upload`               | ✅    | Upload files (max 3)      |
| POST   | `/api/chat/{id}/submission` | ✅    | Submit for evaluation     |
| GET    | `/api/evaluate/stream`      | ✅    | Start evaluation (SSE)    |
| DELETE | `/api/chat/{id}`            | ✅    | Delete session            |

---

## 🎯 Common Request Bodies

### Login
```json
{
  "email": "test@example.com"
}
```

### Create Chat
```json
{
  "title": "AI Recipe Generator"
}
```

### Create Submission
```json
{
  "descriptionText": "An AI-powered recipe generator that creates personalized meal plans based on dietary restrictions and available ingredients.",
  "readmeText": "# Recipe Generator\n\nBuilt with React and TensorFlow",
  "codeSnippetsText": "const generateRecipe = async (ingredients) => {...}"
}
```

---

## ⚡ Quick Tips

### ✅ DO
- Login first before testing auth-required endpoints
- Save chat session IDs for later use
- Use cURL for SSE streaming evaluation
- Check session with `GET /api/auth/session`

### ❌ DON'T  
- Try to evaluate without creating submission first
- Upload more than 3 files per session
- Upload files larger than 5MB
- Expect SSE to display properly in Swagger UI

---

## 🐛 Troubleshooting

| Problem                 | Solution                                                                         |
| ----------------------- | -------------------------------------------------------------------------------- |
| 401 Unauthorized        | Login via `POST /api/auth/magic-link`                                            |
| 400 No submission found | Create submission via `POST /api/chat/{id}/submission` first                     |
| File upload fails       | Check: ≤3 files, ≤5MB each, .txt/.md/.pdf only                                   |
| Can't see SSE stream    | Use cURL: `curl -N "http://localhost:4000/api/evaluate/stream?chatSessionId=ID"` |

---

## 📋 HTTP Status Codes

| Code | Meaning                        |
| ---- | ------------------------------ |
| 200  | Success                        |
| 201  | Created                        |
| 204  | Deleted (no content)           |
| 400  | Bad request / validation error |
| 401  | Not logged in                  |
| 403  | No access to resource          |
| 404  | Not found                      |
| 500  | Server error                   |

---

## 🔗 Resources

- **Full Guide:** [/docs/swagger-guide.md](./swagger-guide.md)
- **OpenAPI Spec:** http://localhost:4000/api-docs.json
- **API Reference:** [/docs/api-reference.md](./api-reference.md)

---

**Pro Tip:** Use the "Authorize" button in Swagger UI if available, or just login via magic-link - Swagger handles cookies automatically! 🍪

