# 10: Incident UI with charts

## Goal
A small React + TypeScript app: an incident list and an incident page that shows the timeline, the AI diagnosis and the relevant metric charts.

## Acceptance criteria
- **List:** filter by status and service, severity badges, age. A "New incident" form for manual tickets.
- **Incident page:** header (title, status, severity, ack/resolve buttons), timeline of events, the diagnosis card (suspected service, evidence, runbook links, next steps, confidence, cost), and feedback buttons.
- **Charts:** for the incident's service and the services named in the diagnosis, small line charts of the relevant metrics with the alert threshold and the incident start marked. Use a chart library (Recharts or similar). No dashboard builder.
- Shows "diagnosing…" while the job runs (polling is fine, SSE is a bonus).
- Vite for the build. Lives in `web/`. Talks only to the task 07 API.
- One end-to-end test (Playwright) for the happy path: replay a snapshot → incident appears → diagnosis shows.

## Out of scope
Custom dashboards, auth, multi-user. Real dashboards come from Grafana when the OpenTelemetry Demo runs (milestone 3).

## Think about
Which three things does an on-call engineer need to see in the first five seconds?
