# Roadmap

Time budget: about 10-15 hours a week for 5 weeks. Everything up to milestone 2 runs on an 8GB laptop with no Docker.

## Milestone 1: the agent works on fake data (weeks 1-2)
| # | Task | Calls the Claude API? |
|---|---|---|
| 01 | [Project setup and CI](tasks/01-project-setup.md) | No |
| 02 | [Load and validate snapshots and runbooks](tasks/02-load-data.md) | No |
| 03 | [Runbook keyword search](tasks/03-runbook-search.md) | No |
| 04 | [Telemetry tools](tasks/04-telemetry-tools.md) | No |
| 05 | [Agent loop with Claude tool use](tasks/05-agent-loop.md) | Yes (cents per run) |
| 06 | [Eval harness that gates CI](tasks/06-evals.md) | Offline part no, live part yes |

## Milestone 2: something to show (weeks 3-4)
- Runbooks in hosted Postgres (Neon or Supabase) with full-text search, behind the same search interface as task 03
- Small React UI: pick an incident, watch the tool calls stream in, see the diagnosis
- Cost and latency per run in the UI and in eval reports
- Compare against the baseline: does the agent beat keyword search alone?

## Milestone 3: real telemetry (week 5)
- Run the OpenTelemetry Demo in GitHub Codespaces (16GB machine), flip fault flags, record real snapshots
- Swap snapshot tools for live queries (OpenSearch logs, Prometheus metrics) behind the same tool interface
- Optional: pgvector embeddings for runbooks, measured against full-text search with the eval suite
- Write-up: README with architecture diagram, eval results, and what failed

## Resume line (only once it's true)
Built an on-call incident assistant (TypeScript, Claude tool use, Postgres) that diagnoses OpenTelemetry Demo incidents from logs, metrics and runbooks; an N-case eval suite gates every merge in CI (X% root-cause accuracy, $Y per diagnosis).
