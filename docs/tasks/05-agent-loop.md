# 05: Agent loop with Claude tool use

## Goal
`npm run diagnose -- payment-failure` runs Claude with the tools from task 04 on that snapshot and prints a structured diagnosis, the tool calls it made, tokens used and cost.

## Acceptance criteria
- Uses the official `@anthropic-ai/sdk`. Write the tool-use loop yourself (call, run tools, send results, repeat) so you understand it. You can switch to the SDK's tool runner later.
- The final answer is structured and validated with zod: `suspected_service`, `root_cause`, `evidence[]` (each tied to a log line or metric), `runbook_ids[]`, `next_steps[]`, `confidence`. Options: a `submit_diagnosis` tool with `strict: true`, or structured outputs. Pick one and say why.
- Hard cap on loop iterations. Handle `stop_reason` values other than `tool_use` / `end_turn` (`max_tokens`, `refusal`).
- Logs every run to `runs/<timestamp>.json` (gitignored): messages, tool calls, usage, cost.
- The API key comes from the environment. Model and effort are configurable, default to low effort.
- Tests use a fake client (no network). Test the loop logic: tool dispatch, iteration cap, invalid tool input.

## Read first
- Anthropic docs: Tool use overview and "How to implement tool use".
- Parallel tool calls: all `tool_result` blocks go back in one user message.

## Interview angle
"How do you stop the agent looping forever or making things up?" Iteration cap, evidence must cite tool output, evals (task 06).
