# CLAUDE.md

Guidance for coding agents working in this repo.

## Project
Incident management + AI assistant: alert rules open incidents; the assistant searches runbooks, queries telemetry via tools, and returns a structured diagnosis. Read README.md and docs/roadmap.md first.

## Working agreement (the human owns this project)
- The human is the engineer of record. Explain your plan before writing code, and wait for a go-ahead on anything bigger than one file.
- Work from the task spec in `docs/tasks/`. If the spec is unclear or seems wrong, ask instead of guessing.
- Keep pull requests small: one task, ideally under ~300 changed lines.
- When the human says "I'll write this part", give hints, an outline, or a review. Don't write that code.
- Never commit secrets. API keys live in `.env` (gitignored) or GitHub Actions secrets.

## Code conventions
- TypeScript strict mode. No `any` without a comment saying why.
- Validate everything that crosses a boundary (files, tool inputs from the model, HTTP) with zod.
- Tools are pure functions over a snapshot: `(snapshot, input) => result`. No hidden globals, so they're easy to test.
- Every tool and the search function gets unit tests that use the fixtures in `data/`.
- The assistant code must never read `data/answer-key.json`. Only the eval harness may.

## Commands
(Fill in as they're added in task 01.)
- `npm test`
- `npm run typecheck`
- `npm run lint`

## Cost
- The person building this is on a budget. Default the agent to a low `effort` and log token usage for every run.
- Tests and CI must not call the Claude API. Live evals run only on manual trigger.
