# 04: Telemetry tools

## Goal
The functions the agent will call, as pure functions over a snapshot, each with a JSON schema the model will see.

## Tools
| Tool | Input | Returns |
|---|---|---|
| `get_alert` | none | the alert |
| `query_logs` | `service?`, `level?`, `contains?`, `limit` (max 50) | matching lines, newest first, plus total match count |
| `get_metrics` | `service`, `metric` | the series plus a summary (min, max, last, when it changed) |
| `get_feature_flags` | none | the flags |
| `search_runbooks` | `query`, `k?` | from task 03 |

## Acceptance criteria
- Each tool: zod input schema, a description written for the model, a pure `run(snapshot, input)` function.
- Results are compact. A tool result is tokens you pay for, so `query_logs` must cap and summarize, never dump 250 lines.
- Unknown service or metric returns a helpful error result ("unknown service 'payments', did you mean 'payment'?") instead of throwing.
- Unit tests per tool against the fixtures.

## Think about
- What summary of a metric series would help *you* at 3 AM? Baseline vs current? The minute it jumped?
- Tool descriptions are prompts. Say when to use each tool, not only what it does.
