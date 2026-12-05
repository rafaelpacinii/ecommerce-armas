---
name: seguranca-frontend-oidc
description: "Maintain Angular Bearer token session handling, route guards, first-login password rotation and safe return URLs."
---

# Frontend Session & Guard Security

1. Read [FRONTEND_HANDOFF.md](../../../docs/FRONTEND_HANDOFF.md) and [BUSINESS_RULES.md](../../../docs/BUSINESS_RULES.md).
2. Send `Authorization: Bearer` only to `ConfigService.apiUrl()`. Enforce `authGuard` and `adminGuard` for UX while relying on backend authorization as authoritative.
