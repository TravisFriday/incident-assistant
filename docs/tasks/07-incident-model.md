# 07: Incident data model and API

## Goal
Incidents are first-class records with a lifecycle, stored in Postgres and exposed over an HTTP API. Tickets can be created by hand.

## Lifecycle
`open` → `acknowledged` → `resolved` (and `resolved` → `open` if it comes back). Every change is an event on the incident's timeline.

## Acceptance criteria
- Tables (migrations checked in): `incidents` (id, title, service, severity P1-P4, status, source `manual|alert`, snapshot_id, created_at, acknowledged_at, resolved_at) and `incident_events` (incident_id, at, type, actor, payload JSON). The timeline is the events, not mutable columns alone.
- API: `POST /incidents`, `GET /incidents?status=&service=`, `GET /incidents/:id` (with timeline), `POST /incidents/:id/ack`, `POST /incidents/:id/resolve`, `POST /incidents/:id/notes`.
- Invalid transitions (e.g. ack a resolved incident) return 409 with a clear message. Request bodies validated with zod.
- Tests cover the state machine as pure functions, plus API tests against a test database (or an in-memory repository behind the same interface).
- Hosted Postgres (Neon or Supabase free tier). Connection string in `.env` and a GitHub secret.

## Decisions for you
- HTTP framework: Fastify, Hono or Express? Why?
- Query layer: raw SQL with `pg`, a query builder (Kysely), or an ORM (Drizzle, Prisma)?
- Store MTTA / MTTR as columns or compute from events?

## Interview angle
"Why an event log?" Audit trail, timeline UI for free, and you can compute metrics like MTTA and MTTR later.
