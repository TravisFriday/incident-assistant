# 09: The assistant diagnoses new incidents

## Goal
When an incident opens, the agent from task 05 runs on it and attaches its structured diagnosis to the incident timeline.

## Acceptance criteria
- Opening an incident queues a diagnosis job. The API returns right away and the job runs in the background (an in-process queue is fine for now).
- The diagnosis is stored as an incident event (`type: "diagnosis"`) with the full structured output, tool calls, tokens, cost and latency.
- Failures (API error, iteration cap, invalid output) are recorded as a `diagnosis_failed` event and don't break the incident.
- A human can rate the diagnosis (`helpful` / `wrong`) via `POST /incidents/:id/diagnosis-feedback`. Store it, because it becomes eval data.
- `POST /incidents/:id/diagnose` re-runs it on demand.
- Cost guard: a daily spend cap in config. Past the cap, skip and record why.
- Tests use the fake Claude client from task 05.

## Think about
- Should P4 incidents trigger a paid model call at all?
- What happens if two diagnoses for the same incident run at once?

## Interview angle
Human feedback flowing back into evals is the loop companies want: "thumbs-down diagnoses become regression cases."
