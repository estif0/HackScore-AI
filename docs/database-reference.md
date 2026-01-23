# Database Quick Reference

## Common Commands

### Start Database
```bash
docker compose up -d postgres
```

### Stop Database
```bash
docker compose down postgres
```

### View Logs
```bash
docker logs hackscore-postgres -f
```

### Connect to Database
```bash
docker exec -it hackscore-postgres psql -U postgres -d hackscore_dev
```

## Prisma Commands

### Create Migration
```bash
cd apps/api
pnpm prisma migrate dev --name migration_name
```

### Apply Migrations (Production)
```bash
pnpm prisma migrate deploy
```

### Reset Database
```bash
pnpm db:reset
```

### Seed Database
```bash
pnpm db:seed
```

### Generate Client
```bash
pnpm prisma generate
```

### Open Prisma Studio
```bash
pnpm db:studio
```

## Useful SQL Queries

### View All Tables
```sql
\dt
```

### View Users
```sql
SELECT * FROM users;
```

### View Chat Sessions
```sql
SELECT id, title, status, final_score, verdict 
FROM chat_sessions 
ORDER BY created_at DESC;
```

### View Messages
```sql
SELECT m.id, m.role, m.subtype, c.title as chat_title
FROM messages m
JOIN chat_sessions c ON m.chat_session_id = c.id
ORDER BY m.created_at DESC
LIMIT 10;
```

### View Sessions
```sql
SELECT * FROM session;
```

### Count Records
```sql
SELECT 
  (SELECT COUNT(*) FROM users) as users,
  (SELECT COUNT(*) FROM chat_sessions) as chats,
  (SELECT COUNT(*) FROM messages) as messages,
  (SELECT COUNT(*) FROM uploaded_files) as files;
```

## Using Prisma Client

### Query Examples

```typescript
import { prisma } from "./lib/prisma.js";

// Find user by email
const user = await prisma.user.findUnique({
  where: { email: "user@example.com" }
});

// Create chat session
const chat = await prisma.chatSession.create({
  data: {
    userId: user.id,
    title: "My Project",
    status: "evaluating"
  }
});

// Get chat with messages
const chatWithMessages = await prisma.chatSession.findUnique({
  where: { id: chatId },
  include: {
    messages: {
      orderBy: { createdAt: "asc" }
    },
    uploadedFiles: true
  }
});

// Update chat session
await prisma.chatSession.update({
  where: { id: chatId },
  data: {
    status: "completed",
    finalScore: 8.5,
    verdict: "Strong Candidate"
  }
});
```

## Troubleshooting

### Port Already in Use
```bash
# Find what's using port 5433
sudo lsof -i :5433

# Change port in docker-compose.yml and .env
```

### Connection Refused
```bash
# Check if database is running
docker ps | grep postgres

# Check connection string
echo $DATABASE_URL
```

### Migration Issues
```bash
# Check migration status
pnpm prisma migrate status

# Reset if needed
pnpm db:reset
```

### Schema Out of Sync
```bash
# Pull current database schema
pnpm prisma db pull

# Push schema changes (dev only)
pnpm prisma db push
```
