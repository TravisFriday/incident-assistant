---
id: rb-memory-leak
title: Service memory growing until OOM kill
services: [recommendation, email, ad]
tags: [memory, oom, leak, restart, gc, cache]
---
# Memory growing until OOM

## Symptoms
- Container memory climbs steadily; pod restarts with `OOMKilled`.
- Latency rises before each restart as GC works harder.

## Diagnosis
1. Check `container_memory_working_set_bytes` for the service over the last hour.
2. Look for restarts in logs (`Starting server` repeating).
3. For `recommendation`, check flag `recommendationCacheFailure` (unbounded cache growth).
4. For `email`, check flag `emailMemoryLeak`.

## Mitigation
- Disable the flag or roll back; raise memory limit only as a stopgap.
