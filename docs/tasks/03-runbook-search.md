# 03: Runbook keyword search

## Goal
`searchRunbooks(query, k)` returns the top-k runbooks with a score and a short snippet. No database yet, all in memory.

## Acceptance criteria
- Define a `RunbookSearch` interface. Your in-memory version implements it, so the Postgres version (milestone 2) can drop in.
- Ranking uses title, tags and body (weight them, e.g. title and tags count more).
- Tests with at least 6 queries, e.g. "checkout failed to charge card" ranks `rb-payment-errors` first, "consumer lag orders" ranks `rb-kafka-lag` first.
- Results include `id`, `title`, `score`, `snippet`.

## Decisions for you
- Simple term counting, TF-IDF or BM25? Start simple, and write down what breaks.
- Tokenizing: lowercase, split on non-letters, drop stop words? What about `product-catalog` or `OLJCESPC7Z`?

## Interview angle
Retrieval quality is measurable. Keep your test queries, they become eval cases for "keyword vs Postgres FTS vs embeddings".
