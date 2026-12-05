# 08: Alert rules that open incidents automatically

## Goal
A rule like "checkout error_rate > 0.05 for 2 minutes → open a P1" is evaluated against metric data and opens (or updates) an incident.

## Acceptance criteria
- Rules defined in `config/alert-rules.json` (validated with zod): `service`, `metric`, `operator`, `threshold`, `for_minutes`, `severity`, `title`.
- A pure evaluator: `evaluate(rules, metricSeries, now) → firing alerts`. "For N minutes" means N consecutive points over the threshold, not one spike.
- **Dedup:** if an incident for the same rule is already open, add an event to it instead of opening another.
- **Auto-resolve (optional):** after N minutes back under the threshold, add a "recovered" event. Decide whether it resolves the incident or only suggests it.
- `npm run replay -- payment-failure` replays a snapshot's metrics minute by minute through the evaluator and opens incidents via the task 07 API. This is how you demo it without real telemetry.
- Tests: threshold not crossed, a single-point spike (no fire), sustained breach (fires once), dedup, recovery.

## Think about
- Flapping: a metric bouncing around the threshold. How do you avoid 20 incidents?
- Later the evaluator runs on a schedule against Prometheus. Keep the data source behind an interface.
