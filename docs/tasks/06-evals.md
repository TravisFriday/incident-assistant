# 06: Eval harness that gates CI

## Goal
`npm run eval` runs the assistant on every snapshot, scores it against `data/answer-key.json`, prints a table and exits non-zero below a threshold.

## Acceptance criteria
- Scores per case: right root-cause service, cited the right runbook, mentioned the must-mention fact, evidence is real (every quoted log line exists in the snapshot). Plus tokens, cost, latency.
- Two modes:
  - **Offline** (runs in CI on every PR, free): retrieval evals for task 03 and tool tests, plus replay of saved agent runs to check the scorer.
  - **Live** (manual `workflow_dispatch`, uses the `ANTHROPIC_API_KEY` secret): runs the real agent, posts the report as a job summary.
- A threshold file (e.g. `evals/thresholds.json`) so a regression fails the job.
- Write 3+ new hard cases yourself: an alert on the wrong service, a red herring warning, two faults at once.

## Think about
- Why is "the agent named the right service" not enough? (Lucky guesses.) How do you check the evidence?
- Models are not deterministic. Run each live case 3 times? Report pass rate?

## Interview angle
This is the part most AI side projects skip. "Evals gate my deploys" is the line that gets follow-up questions.
