# Copilot Instructions for node-mysql-crud-api

## Project Overview
A modern Node.js REST API for user CRUD operations built with **Prisma ORM** and Express.js, backed by MySQL, containerized with Docker Compose.

**Key Stack:** Express.js, Prisma ORM, MySQL, Docker Compose, Node.js 18

---

## Architecture & Critical Data Flows

### Layered Architecture
```
server.mjs              → Entry point, route definitions
controllers/            → HTTP request handlers, validation, responses
services/userService.mjs → Business logic, database queries via Prisma
prisma/schema.prisma    → Type-safe data model definition
```

### Service Architecture (Docker)
- **API Service** (`app`): Express server on port 3000 (Node.js 18 container)
- **Database Service** (`db`): MySQL container on port 3306
- **ORM Layer**: Prisma client manages all database communication

### Database Connection Pattern
- **Prisma Client** auto-manages connection pooling (no manual retry logic needed)
- Connection verification happens at server startup via `prisma.$queryRaw`
- `DATABASE_URL` environment variable in `.env` configures Prisma
- Automatic migrations via `npx prisma migrate deploy` in Dockerfile

**Schema-Driven Development:** Model defined in [prisma/schema.prisma](prisma/schema.prisma), generates type-safe client code automatically.

### Key Data Model
```prisma
model User {
  id        Int     @id @default(autoincrement())
  name      String
  email     String  @unique
  phone     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## Developer Workflows

### Local Development
```bash
# Start both services (includes DB migrations automatically)
docker compose up --build

# In another terminal, run tests
docker compose exec app npm test

# Access API
curl http://localhost:3000/users
```

### Database Schema Changes
```bash
# Create new migration (generates migration file)
npx prisma migrate dev --name add_new_field

# Apply migrations in production
npx prisma migrate deploy
```

### Generate Types
```bash
# Update Prisma client (auto-run after npm install)
npm run prisma:generate
```

### Testing
```bash
# Run inside container
docker compose exec app npm test

# Tests use HTTP requests to /users endpoints, NOT direct SQL
```

---

## Code Patterns & Conventions

### Controller Pattern (HTTP Layer)
Controllers in [controllers/userController.mjs](controllers/userController.mjs) handle:
- Input validation (required fields, type checking)
- Service calls
- Error handling with appropriate HTTP status codes
- Response formatting

```javascript
export const createUser = async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'name y email son requeridos' });
  }
  const user = await UserService.createUser({ name, email, phone });
  res.status(201).json(user);
};
```

### Service Pattern (Business Logic)
Services in [services/userService.mjs](services/userService.mjs) use Prisma for database queries:

```javascript
static async createUser(data) {
  return await prisma.user.create({
    data: { name: data.name, email: data.email, phone: data.phone || null }
  });
}
```

**Always use Prisma methods** (`create`, `findUnique`, `update`, `delete`) - never write raw SQL unless unavoidable.

### Error Handling
- Prisma errors have specific codes (e.g., `P2002` = unique constraint violation)
- Handle Prisma errors in controllers before sending responses
- Log with emoji prefixes (`✅`, `❌`) for clarity

---

## Routing Conventions

| Method | Route | Controller | Status |
|--------|-------|-----------|--------|
| GET | `/users` | `getAllUsers` | 200 |
| GET | `/users/:id` | `getUserById` | 200, 404 |
| POST | `/users` | `createUser` | 201, 400, 500 |
| PUT | `/users/:id` | `updateUser` | 200, 400, 404, 500 |
| DELETE | `/users/:id` | `deleteUser` | 204, 404, 500 |

---

## Critical Integration Points

### Prisma Client Lifecycle
- Single `PrismaClient` instance in [services/userService.mjs](services/userService.mjs)
- Exported as `default` for use in all services
- Connection pooling automatic - no manual management needed
- Graceful shutdown handled by Prisma on process termination

### Docker Migrations
Dockerfile runs migrations before starting server:
```dockerfile
CMD ["sh", "-c", "npx prisma migrate deploy && node server.mjs"]
```

This ensures database schema always matches code.

### Type Safety
Prisma generates `@prisma/client` types automatically - editors show autocomplete for all database operations:
```javascript
// IDE knows what fields User has
const user = await prisma.user.findUnique({ where: { id: 1 } });
// user.name, user.email all autocomplete
```

---

## Common Pitfalls & Conventions

1. **Never skip schema changes** - Always run migrations before deploying
2. **Use Prisma methods** - Don't use `prisma.$queryRaw` unless absolutely necessary
3. **Validate in controllers** - Keep business logic in services
4. **Email is unique** - Prisma enforces constraint; handle `P2002` errors gracefully
5. **Test via HTTP** - Tests call `/users` endpoints, not database directly
6. **Language**: Comments and console output in Spanish; maintain consistency

---

## Testing Strategy

[server.test.mjs](server.test.mjs) uses Node.js test framework with HTTP requests:
- Tests call actual API endpoints
- 10+ test cases covering CRUD operations and edge cases
- Automatically cleans up test data after each test
- Run with: `docker compose exec app npm test`

Example test:
```javascript
test('POST /users - Crear nuevo usuario', async (t) => {
  const { status, data } = await apiRequest('POST', '/users', {
    name: 'Test User',
    email: 'test@example.com'
  });
  assert.strictEqual(status, 201);
  assert.ok(data.id);
});
```

---

## Adding New Features

### Add a new endpoint:
1. **Update schema** ([prisma/schema.prisma](prisma/schema.prisma)) if needed
2. **Add service method** ([services/userService.mjs](services/userService.mjs))
3. **Add controller** ([controllers/userController.mjs](controllers/userController.mjs))
4. **Add route** ([server.mjs](server.mjs))
5. **Add tests** ([server.test.mjs](server.test.mjs))
6. **Run migration** if schema changed: `npx prisma migrate dev`
