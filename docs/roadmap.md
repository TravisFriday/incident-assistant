# Roadmap

Time budget: about 10-15 hours a week for 6-7 weeks. Everything up to milestone 2 runs on an 8GB laptop with no Docker.

## Milestone 1: the agent works on fake data (weeks 1-2)
| # | Task | Calls the Claude API? |
|---|---|---|
| 01 | [Project setup and CI](tasks/01-project-setup.md) | No |
| 02 | [Load and validate snapshots and runbooks](tasks/02-load-data.md) | No |
| 03 | [Runbook keyword search](tasks/03-runbook-search.md) | No |
| 04 | [Telemetry tools](tasks/04-telemetry-tools.md) | No |
| 05 | [Agent loop with Claude tool use](tasks/05-agent-loop.md) | Yes (cents per run) |
| 06 | [Eval harness that gates CI](tasks/06-evals.md) | Offline part no, live part yes |

## Milestone 2: incident management (weeks 3-4.5)
| # | Task | Calls the Claude API? |
|---|---|---|
| 07 | [Incident data model and API](tasks/07-incident-model.md) | No |
| 08 | [Alert rules that open incidents automatically](tasks/08-alert-rules.md) | No |
| 09 | [The assistant diagnoses new incidents](tasks/09-auto-diagnose.md) | Yes |
| 10 | [Incident UI with charts](tasks/10-incident-ui.md) | No |

Also in this milestone: runbooks in Postgres full-text search behind the task 03 interface, and cost/latency per diagnosis in the UI and eval reports.

The demo: replay a snapshot → an alert rule fires → an incident opens → the assistant attaches a diagnosis with evidence and a runbook → you ack and resolve it.

## Milestone 3: real telemetry (weeks 5-6)
- Run the OpenTelemetry Demo in GitHub Codespaces (16GB machine), flip fault flags, record real snapshots
- Swap snapshot tools for live queries (OpenSearch logs, Prometheus metrics) behind the same tool interface
- Alert rules evaluate against Prometheus; link each incident to the matching Grafana dashboard
- Optional: pgvector embeddings for runbooks, measured against full-text search with the eval suite
- Write-up: README with architecture diagram, eval results, and what failed

## Resume line (only once it's true)
Built an incident management system (TypeScript, React, Postgres) where metric alert rules open incidents and a Claude tool-use agent diagnoses them from logs, metrics and runbooks; an N-case eval suite gates every merge in CI (X% root-cause accuracy, $Y per diagnosis).
