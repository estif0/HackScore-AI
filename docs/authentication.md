# Authentication Setup Guide

## Overview

HackScore-AI uses **Passport.js** with **session-based authentication** for secure user management. The system supports:

- **Google OAuth 2.0** (primary method)
- **Magic Link Email Authentication** (simplified for MVP)

## Architecture

### Components

1. **Passport.js** - Authentication middleware
2. **Express Session** - Session management with PostgreSQL storage
3. **connect-pg-simple** - PostgreSQL session store
4. **JWT** (optional) - For stateless API tokens

### Session Storage

Sessions are stored in PostgreSQL using `connect-pg-simple`, which automatically creates a `session` table. Sessions persist for **7 days** by default.

## Configuration

### Environment Variables

Add these to your `.env` file:

```bash
# Required
AUTH_SECRET=your_secure_random_string_here
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/hackscore_dev

# Google OAuth (Required for OAuth flow)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Base URL (for OAuth callbacks)
BASE_URL=http://localhost:4000
```

### Generate AUTH_SECRET

```bash
openssl rand -base64 32
```

## Google OAuth Setup

### 1. Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
5. Choose **Web application**
6. Add authorized redirect URIs:
   - Development: `http://localhost:4000/api/auth/google/callback`
   - Production: `https://yourdomain.com/api/auth/google/callback`

### 2. Add Credentials to .env

```bash
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
```

## API Endpoints

### Check Session

```bash
GET /api/auth/session
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "authProvider": "google",
    "createdAt": "2026-01-23T09:00:00.000Z"
  }
}
```

### Google OAuth Login

```bash
GET /api/auth/google
```

Redirects to Google OAuth consent screen.

### Google OAuth Callback

```bash
GET /api/auth/google/callback
```

Handled automatically by Passport. Redirects to frontend on success.

### Magic Link (Simplified for MVP)

```bash
POST /api/auth/magic-link
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Note:** In MVP, this auto-logs in the user. In production, this should send an email with a secure token.

### Logout

```bash
POST /api/auth/logout
```

Destroys session and clears cookies.

## Using Authentication in Routes

### Protect a Route

```typescript
import { requireAuth } from "./middleware/auth.js";

router.get("/protected-route", requireAuth, (req, res) => {
  // req.user is available here
  res.json({ user: req.user });
});
```

### Optional Authentication

```typescript
import { attachUser } from "./middleware/auth.js";

router.get("/optional-auth", attachUser, (req, res) => {
  // req.user may be null
  if (req.user) {
    res.json({ message: "Welcome back!", user: req.user });
  } else {
    res.json({ message: "Welcome, guest!" });
  }
});
```

### Get Current User

```typescript
import { getCurrentUser } from "./middleware/auth.js";

router.get("/me", (req, res) => {
  const user = getCurrentUser(req);
  if (!user) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  res.json({ user });
});
```

## Testing Authentication

### 1. Start the Server

```bash
cd apps/api
pnpm dev
```

### 2. Test Session Endpoint

```bash
curl http://localhost:4000/api/auth/session
# Response: {"user":null}
```

### 3. Test Magic Link (MVP Demo Mode)

```bash
curl -X POST http://localhost:4000/api/auth/magic-link \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}' \
  --cookie-jar cookies.txt
```

### 4. Test Authenticated Endpoint

```bash
curl http://localhost:4000/api/auth/session \
  --cookie cookies.txt
# Response: {"user":{"id":"...","email":"test@example.com",...}}
```

### 5. Test Google OAuth

Open in browser:
```
http://localhost:4000/api/auth/google
```

## Security Considerations

### Production Checklist

- [ ] Change `AUTH_SECRET` to a secure random string
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS only (`secure: true` cookies)
- [ ] Implement proper magic link with email service (SendGrid, AWS SES)
- [ ] Add rate limiting to authentication endpoints
- [ ] Enable CSRF protection
- [ ] Set appropriate CORS origins
- [ ] Rotate Google OAuth credentials regularly
- [ ] Monitor failed login attempts

### Development vs Production

| Feature         | Development      | Production           |
| --------------- | ---------------- | -------------------- |
| Cookie Secure   | `false`          | `true` (HTTPS only)  |
| Session Logging | Enabled          | Error only           |
| Magic Link      | Auto-login       | Secure token + email |
| CORS            | `*` or localhost | Specific domain      |

## Troubleshooting

### Sessions Not Persisting

1. Check PostgreSQL connection
2. Verify `session` table exists (auto-created)
3. Check cookie settings in browser DevTools
4. Ensure `credentials: true` in CORS config

### Google OAuth Not Working

1. Verify redirect URI matches Google Console
2. Check `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
3. Ensure Google+ API is enabled
4. Check callback URL in `authConfig.google.callbackURL`

### CORS Errors

```typescript
// In index.ts, ensure CORS allows credentials
app.use(cors({
  origin: process.env.BASE_URL || "http://localhost:3000",
  credentials: true,
}));
```

## Database Schema

The authentication system uses the following tables:

### users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  auth_provider VARCHAR NOT NULL,
  created_at TIMESTAMP NOT NULL
);
```

### session (auto-created)
```sql
CREATE TABLE session (
  sid VARCHAR NOT NULL PRIMARY KEY,
  sess JSON NOT NULL,
  expire TIMESTAMP NOT NULL
);
```

## Next Steps

- [ ] Implement proper email service for magic links
- [ ] Add GitHub OAuth provider
- [ ] Implement refresh tokens for long-lived sessions
- [ ] Add two-factor authentication (2FA)
- [ ] Implement account deletion and data export (GDPR)

## References

- [Passport.js Documentation](http://www.passportjs.org/)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Express Session](https://github.com/expressjs/session)
- [connect-pg-simple](https://github.com/voxpelli/node-connect-pg-simple)
