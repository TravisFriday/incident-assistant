# On-call Incident Assistant

An incident management system with an AI assistant for on-call engineers. Alert rules on metrics open incidents automatically (or you file one by hand). For each incident it searches runbooks, queries logs and metrics through tool calls, and attaches a structured diagnosis: the suspected service, the evidence, the runbook to follow and next steps. An eval suite runs in CI and blocks merges when answer quality drops.

The target system is the [OpenTelemetry Demo](https://github.com/open-telemetry/opentelemetry-demo) ("Astronomy Shop"), which has built-in fault flags (payment failures, cache failures, Kafka lag, memory leaks). Until the real demo is wired up, the assistant runs against recorded snapshot files in `data/snapshots/`.

> Status: early. See [docs/roadmap.md](docs/roadmap.md) for what's built and what's next.

## Stack

- Node 22 + TypeScript
- Claude API (tool use) for the agent loop
- Postgres full-text search for runbooks (later: pgvector embeddings)
- React + TypeScript incident UI (later)
- GitHub Actions: typecheck, tests, evals

## What's in the repo today

| Path | What it is |
|---|---|
| `data/snapshots/*.json` | Fake telemetry for 6 incidents: alert, logs, metrics, feature flags |
| `data/runbooks/*.md` | Runbooks with front matter (`id`, `services`, `tags`) |
| `data/answer-key.json` | Ground truth for evals. The assistant must never read it |
| `scripts/gen-snapshots.mjs` | Regenerates the snapshots (`node scripts/gen-snapshots.mjs`) |
| `docs/tasks/` | Specs for the next pieces of work |

## How this project is built

I build this with agentic coding (Claude Code), but I own the design and review every line. Each change starts as a task spec with acceptance criteria, lands as a small pull request, and gets a review before merge. See [docs/workflow.md](docs/workflow.md).
