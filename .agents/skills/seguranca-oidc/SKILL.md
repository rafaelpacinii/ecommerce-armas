---
name: seguranca-oidc
description: "Enforce Quarkus SmallRye JWT RSA PKCS#8 authentication, PBKDF2 password hashing, role checks and subject ownership."
---

# Backend JWT & Password Security

1. Read [AGENTS.md](../../../AGENTS.md), [BUSINESS_RULES.md](../../../docs/BUSINESS_RULES.md) (`BR-IAM-*`), and [DEPLOY_VPS_LOCAL.md](../../../docs/DEPLOY_VPS_LOCAL.md).
2. Sign and verify JWTs with RSA 2048 PKCS#8 keys mounted at `/run/secrets/` in production; hash passwords exclusively with `SenhaService` (`PBKDF2WithHmacSHA256`, 600,000 iterations).
3. Enforce `@RolesAllowed` / `@Authenticated` on every non-public endpoint and resolve customer identity strictly from JWT `sub`.
