---
name: security-and-payment-audit
description: "Audit JWT ownership, PCE compliance gates, Stripe webhook HMAC verification and zero card-data handling."
---

# Security, Compliance & Stripe Payment Audit

1. Read [BUSINESS_RULES.md](../../../docs/BUSINESS_RULES.md) (`BR-IAM`, `BR-LEG`, `BR-CMP`, `BR-PAY`) and [FRONTEND_HANDOFF.md](../../../docs/FRONTEND_HANDOFF.md).
2. Verify IDOR prevention, Mod-11/SINARM/SIGMA validation, 2-stage compliance release locks, deterministic stock locking, and Stripe webhook signature deduplication.
