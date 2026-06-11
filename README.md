# Express Task API

> A RESTful **Task Management API** built with **Node.js + Express + TypeScript + Zod**, using a
> clean **layered architecture** (routes → service → repository) with validation, structured error
> handling, filtering, and pagination.

[![CI](https://github.com/akinifecode/express-task-api/actions/workflows/ci.yml/badge.svg)](https://github.com/akinifecode/express-task-api/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-18%2B-339933)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## What this demonstrates

A well-structured **Node.js backend** in TypeScript — the kind of API service that anchors a
microservice. It showcases:

- **Layered architecture** — HTTP routes are thin; business logic lives in a `TaskService`;
  persistence sits behind a `TaskRepository` interface (in-memory here, swap for a DB without
  touching the rest).
- **Schema validation with Zod** — request bodies and query strings are parsed/coerced, with
  defaults applied and clear 400 responses on failure.
- **Structured error handling** — a typed `AppError`/`NotFoundError` hierarchy and a central error
  middleware produce consistent JSON errors.
- **Filtering + pagination** — list by status, priority, tag, or free-text search, paged with
  `page`/`limit`.
- **Strict TypeScript** (`strict` + `noUncheckedIndexedAccess`) and a real test suite
  (**Jest + Supertest**) covering the schema, service, and HTTP layers.

---

## Tech stack

**Node.js 18+** · **Express 4** · **TypeScript 5** (strict) · **Zod** · **Jest** + **Supertest** ·
**Docker** · **GitHub Actions**

---

## Quickstart

```bash
npm install
npm run dev          # http://localhost:3000

npm test             # Jest + Supertest (19 tests)
npm run typecheck    # strict tsc --noEmit
npm run build        # compile to dist/
```

### Docker

```bash
docker build -t express-task-api .
docker run --rm -p 3000:3000 express-task-api
```

---

## API

Base path: `/api/tasks`. A task:

```jsonc
{
  "id": "uuid",
  "title": "Set up CI pipeline",
  "description": "Add GitHub Actions…",
  "status": "todo | in_progress | done",
  "priority": "low | medium | high",
  "tags": ["devops"],
  "dueDate": "2026-02-01T00:00:00.000Z | null",
  "createdAt": "…",
  "updatedAt": "…"
}
```

| Method | Path | Description |
|--------|------|-------------|
| `GET`  | `/health` | Liveness + uptime |
| `GET`  | `/api/tasks` | List tasks — `?status=&priority=&tag=&q=&page=&limit=` (paginated) |
| `POST` | `/api/tasks` | Create a task (validated) |
| `GET`  | `/api/tasks/:id` | Get one (404 if missing) |
| `PATCH`| `/api/tasks/:id` | Partial update |
| `DELETE`| `/api/tasks/:id` | Delete (204) |

```bash
# Create
curl -s -XPOST localhost:3000/api/tasks -H 'content-type: application/json' \
  -d '{"title":"Ship release","priority":"high","tags":["release"]}' | jq

# List high-priority, in-progress tasks, page 1
curl -s "localhost:3000/api/tasks?priority=high&status=in_progress&page=1&limit=10" | jq

# Validation error -> 400
curl -s -XPOST localhost:3000/api/tasks -H 'content-type: application/json' -d '{"title":""}' | jq
# { "error": "Validation failed", "details": { "fieldErrors": { "title": ["String must contain at least 1 character(s)"] } } }
```

The list response is paginated:

```json
{ "items": [ /* tasks */ ], "page": 1, "limit": 20, "total": 3 }
```

---

## Architecture

```
   HTTP request
        │
        ▼
   routes/  ──(zod validate middleware)──►  res.locals
        │
        ▼
   services/TaskService     ← business logic, throws typed errors
        │
        ▼
   repository/TaskRepository ← interface; InMemory impl (swap for a DB)
        │
   errors → middleware/errorHandler → consistent JSON
```

```
src/
├── app.ts              # express app factory (testable; no listen)
├── index.ts            # server bootstrap
├── routes/             # health, tasks
├── services/           # TaskService (business logic)
├── repository/         # TaskRepository interface + in-memory impl + seed
├── middleware/         # zod validation + error handler
├── schemas.ts          # zod schemas + inferred types
├── types.ts  errors.ts  config.ts
└── tests/              # jest + supertest (schema, service, API)
```

---

## Testing

```bash
npm test
```

19 tests across three layers — Zod schemas (defaults/coercion/rejection), `TaskService` (CRUD,
filtering, pagination, not-found), and the HTTP API end-to-end via Supertest. CI runs typecheck +
tests + build on Node 18/20/22.

---

## Future work

- Swap the in-memory repository for PostgreSQL (Prisma) — the interface is already isolated.
- AuthN/AuthZ (JWT), rate limiting, and request logging (pino).
- OpenAPI spec + Swagger UI generated from the Zod schemas.
- Cursor-based pagination and optimistic-concurrency updates.

---

## License

MIT © 2026 Ifeoluwa Jeffrey Akinluyi
