# External Integrations Setup (Stripe & Cloudflare R2)

Follow [DEPLOY_VPS_LOCAL.md](../DEPLOY_VPS_LOCAL.md) and [BUSINESS_RULES.md](../BUSINESS_RULES.md).

- **Stripe test environment:** Use the private configuration for the test API and webhook signing secrets. The [local deployment guide](../DEPLOY_VPS_LOCAL.md#storefront-checkout-in-the-stripe-test-environment) describes the hosted Checkout listener under `/api/compras/stripe/webhook`. The [PaymentIntent section](../DEPLOY_VPS_LOCAL.md#7-paymentintent-test-environment) describes the separate endpoint for that contract.
- **Uploads:** Files default to the persistent Docker volume `/var/lib/ecommerce-armas/uploads`. Optional Cloudflare R2 can be enabled via `R2_ENABLED=true` (see [cloudflare-r2.md](../others/cloudflare-r2.md)).
