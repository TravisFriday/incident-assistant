---
id: rb-payment-errors
title: Payment service returning errors
services: [payment, checkout]
tags: [payment, charge, 5xx, checkout-failed, feature-flag]
---
# Payment service returning errors

## Symptoms
- Checkout success rate drops; `checkout` logs show `failed to charge card`.
- `payment` service logs `Payment request failed` with `Invalid token` or `app.loyalty.level` attributes.
- Error rate on `oteldemo.PaymentService/Charge` spans rises above 5%.

## Diagnosis
1. Query `payment` logs at level `error` for the last 15 minutes. Look for a repeated error message.
2. Check whether the feature flag `paymentFailure` is enabled in flagd (demo-only fault injection).
3. Compare `payment` error rate with `checkout` error rate. If both rise together, payment is the source.
4. If payment logs are empty but checkout shows `connection refused`, see rb-payment-unreachable.

## Mitigation
- Disable the `paymentFailure` flag, or roll back the last payment deploy.
- If a third-party processor is failing, enable the fallback processor and page the payments team.
