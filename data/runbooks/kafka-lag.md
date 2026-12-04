---
id: rb-kafka-lag
title: Kafka consumer lag on orders topic
services: [kafka, accounting, fraud-detection, checkout]
tags: [kafka, consumer-lag, queue, orders, backlog, slow-consumer]
---
# Kafka consumer lag on the orders topic

## Symptoms
- `accounting` and `fraud-detection` fall behind; consumer lag on `orders` grows.
- Checkout still succeeds (publishing is async), so users may not notice at first.

## Diagnosis
1. Check `kafka_consumer_lag` for the `orders` topic per consumer group.
2. Query `accounting` / `fraud-detection` logs for slow processing warnings.
3. Check flag `kafkaQueueProblems` (demo fault that floods the queue and slows consumers).

## Mitigation
- Scale consumers, disable `kafkaQueueProblems`, and watch lag drain.
