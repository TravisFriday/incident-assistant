# 01: Project setup and CI

## Goal
A Node 22 + TypeScript project with tests, lint and a GitHub Actions workflow that runs them on every PR.

## Acceptance criteria
- `npm test`, `npm run typecheck`, `npm run lint` all work from a fresh clone after `npm ci`.
- TypeScript `strict: true`. Source in `src/`, tests next to the code or in `test/`.
- `.gitignore` covers `node_modules`, `dist`, `.env`.
- `.github/workflows/ci.yml` runs on pull requests and pushes to `main`: install, typecheck, lint, test.
- One trivial passing test, so CI proves it's wired up.
- CLAUDE.md "Commands" section updated.

## Decisions for you to make (write them in the PR)
- Test runner: Vitest or Node's built-in `node:test`? Trade-offs?
- How will you run TS: `tsx`, `tsc` then `node`, or Node's type stripping?
- ESM or CommonJS?

## Out of scope
Any app logic.

## Then
Turn on branch protection for `main` (see docs/workflow.md).
