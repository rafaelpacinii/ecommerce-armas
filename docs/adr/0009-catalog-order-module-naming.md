# 0009. Catalog order module naming

## Decision

Place the catalog order resource, DTO, service, repository and tests in the
existing Quarkus layers. Keep the Stripe test checkout gateway alongside the
service that uses it. Angular uses catalog and customer models for product and
eligibility data, catalog order models for its UUID-based order contract, and
`ComprasApiService` for HTTP requests under `/compras`.

The old `/loja` API mounts the same resource handlers for existing clients and
webhooks. Existing browser redirects are defined together. The old return-origin
property remains a fallback. Keep the original Stripe metadata and idempotency
key prefixes so previously created Checkout sessions and retries remain valid.

The service continues to use the same `sim_*` tables and test-mode payment
behavior. Authorization, history, inventory rules and the separate numeric-ID
order contract continue to apply. This refactor requires no database migration.

## References

- [Original catalog order boundary](0006-academic-order-simulator.md)
- [Hosted test checkout](0007-storefront-test-checkout.md)
- [Source layout](0008-source-layout-from-ecommerce-mouses.md)
