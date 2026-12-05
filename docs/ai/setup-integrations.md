# External Integrations Setup (Stripe & Cloudflare R2)

Follow [DEPLOY_VPS_LOCAL.md](../DEPLOY_VPS_LOCAL.md) and [BUSINESS_RULES.md](../BUSINESS_RULES.md).

- **Stripe Test Mode:** Set `STRIPE_SECRET_KEY=sk_test_...` and `STRIPE_WEBHOOK_SECRET=whsec_...` in `.env` (never commit real keys). Forward webhooks locally via `stripe listen --forward-to localhost/api/webhooks/stripe`. When unset in `%dev`/`%test`, `SimuladorPagamentoGateway` handles local testing safely.
- **Uploads:** Files default to the persistent Docker volume `/var/lib/ecommerce-armas/uploads`. Optional Cloudflare R2 can be enabled via `R2_ENABLED=true` (see [cloudflare-r2.md](../others/cloudflare-r2.md)).
