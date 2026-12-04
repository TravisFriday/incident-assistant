# 02: Load and validate snapshots and runbooks

## Goal
Typed loaders for `data/snapshots/*.json` and `data/runbooks/*.md`, with runtime validation.

## Acceptance criteria
- zod schemas for `Snapshot` (alert, flags, metrics, logs, window) and `Runbook` (front matter + body). Types come from the schemas (`z.infer`).
- `loadSnapshot(id)` and `listSnapshots()`; `loadRunbooks()` parses front matter.
- A malformed file fails with an error that names the file and the bad field.
- Tests: every fixture loads; a broken fixture (write one in the test) fails clearly.

## Hints
- Look at the JSON before writing the schema. What's optional? Is `metrics` the same shape for every service?
- Front matter: a tiny parser is fine, or a library like `gray-matter`. Say which and why.

## Interview angle
"Why validate data you generated yourself?" Because the same schemas later guard real telemetry and model output.
