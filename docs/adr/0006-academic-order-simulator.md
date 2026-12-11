# 0006. Original catalog order boundary

This decision records the original test environment. The storefront routes and payment provider were subsequently updated in [ADR 0007](0007-storefront-test-checkout.md). [ADR 0009](0009-catalog-order-module-naming.md) records the current module and route names.

## Decision

The classroom workflow uses a dedicated synthetic catalog and stock, versioned sample documents and a local payment event simulator. The six stages in the original specification organize the demonstration. The revised specification determines the order transitions, mixed-cart behavior, role actions and correction history. The provided order sequence and compliance activity diagrams inform transaction boundaries and payment retries.

Customer and staff roles reuse the current application session. The simulator stores only their account identifiers for ownership and auditing. Its catalog is seeded with generic fictional products. Its order API accepts seeded sample identifiers and a bounded set of time slots. Its integration surface consists of its own database tables and screens. It has no payment, invoicing, carrier, file upload or inventory integration. The existing business rules remain authoritative in their domain.

## Deployment

Migration V9 creates dedicated tables and deterministic fixtures. It does not rewrite historical data. A database backup and restore also cover simulator records. To recover from a migration failure, preserve the database and follow the normal Flyway forward-correction procedure.
