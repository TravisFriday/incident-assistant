---
id: rb-payment-unreachable
title: Checkout cannot reach payment service
services: [checkout, payment]
tags: [connection-refused, dns, unavailable, grpc, network]
---
# Checkout cannot reach payment service

## Symptoms
- `checkout` logs `rpc error: code = Unavailable desc = connection refused` when calling payment.
- `payment` service itself shows little or no traffic.

## Diagnosis
1. Query `checkout` logs for `Unavailable`.
2. Check `payment` request rate. A drop to near zero means traffic is not arriving.
3. Check the flag `paymentUnreachable` (demo fault that points checkout at a bad address).

## Mitigation
- Fix the service address / DNS entry, or disable `paymentUnreachable`.
