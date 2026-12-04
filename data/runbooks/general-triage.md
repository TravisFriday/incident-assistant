---
id: rb-general-triage
title: General incident triage checklist
services: []
tags: [triage, general, first-steps, latency, errors]
---
# General triage

1. Read the alert: which service, which signal (errors, latency, saturation)?
2. Check the alerting service's error logs. Then check its direct dependencies.
3. Find the first service in the call chain that shows errors. Upstream services often just pass errors along.
4. Look for recent changes: deploys, config, feature flags.
5. Write down evidence (log lines, metric values) before you change anything.
