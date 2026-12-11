# 0007. Storefront and Stripe test checkout

## Decision

The storefront uses the existing customer accounts and the administrative order navigation. V11 retires the seeded training catalog. Historical orders retain their original products. The browser uses ordinary catalog, checkout and order terminology. The checkout and receipts identify the test environment. Documents accepted by the workflow are provided reference samples.

With a configured Stripe test key and signing secret, the authenticated owner starts a hosted Checkout session. The browser return shows the current order status. A signed test-mode Checkout event must match the stored session, internal order ID, BRL amount and provider payment intent before the API can reserve stock. The API uses idempotency keys when creating, canceling and refunding sessions, and prevents local payment confirmation for a Stripe order. If a confirmed payment cannot reserve stock, the order records the pending test refund until Stripe confirms it. When test credentials are absent, an internal payment path supports local demonstrations.

Migration V10 adds the Checkout session mapping and renames the two seeded products. The simulator keeps previous orders and the normal role and ownership checks. The catalog, cart, checkout and customer and staff histories now use the primary application URLs. Earlier storefront links redirect to those pages. The Stripe webhook retains its configured path.
