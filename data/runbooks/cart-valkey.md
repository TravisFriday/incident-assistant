---
id: rb-cart-cache
title: Cart service failing on cache (Valkey) operations
services: [cart, valkey]
tags: [cart, redis, valkey, cache, emptycart, timeout]
---
# Cart service failing on cache operations

## Symptoms
- `cart` logs `Can't access cart storage` or `Wasn't able to connect to redis`.
- Frontend shows empty carts; `EmptyCart` / `AddItem` spans fail.

## Diagnosis
1. Query `cart` logs at level `error`.
2. Check Valkey availability and `cart` p95 latency.
3. Check flag `cartFailure` (demo fault that makes EmptyCart fail).

## Mitigation
- Restart or fail over Valkey; disable `cartFailure`.
