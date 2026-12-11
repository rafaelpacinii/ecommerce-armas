# ADR 0011 — RabbitMQ order event messaging

- **Status:** Accepted (2026-12-11)

## Context

Numeric-order checkout reserves stock within its PostgreSQL transaction. Hosted
Stripe Checkout and signed webhooks control payment settlement. The payment and
stock teams need independent audit entries for newly committed orders.

## Decision

`PedidoComplianceService.criarPedido()` snapshots a new order and fires a CDI
event. The `AFTER_SUCCESS` observer sends the snapshot as persistent JSON to
the durable `pedidos` fanout exchange. The payload includes exact BRL cents,
order and item identifiers, item snapshots and the creation time. Card data,
credentials and tokens are excluded. Checkout retries that return an existing
order do not emit another event.

`processar-pagamento` adds `PAGAMENTO_FILA` to the existing order timeline.
`atualizar-estoque` reads remaining stock, warns at two units or fewer and
adds `ESTOQUE_FILA`. Both entries capture the current order status. Settlement
continues through the existing signed webhook and the checkout transaction
remains responsible for reservation. The response mapper gives the two stages
Portuguese timeline labels through the existing DTO fields.

Each consumer claims `(evento_id, fila)` with a PostgreSQL `INSERT ... ON
CONFLICT DO NOTHING` in the same transaction as its audit write. A duplicate
commits without another audit entry. A failed write rolls back its claim. The
connector acknowledges successful processing after the transaction returns and
routes rejected messages through the direct `pedidos.dlx` exchange to the
consumer's own dead-letter queue.

## Consequences

Publication is best effort. There is a gap between order commit and broker
confirmation, so a process or broker failure can leave a committed order with
missing audit entries. The observer logs publication failures and sends that
remain unconfirmed after five seconds. Checkout can complete while the broker
is unavailable and publication can still succeed after the diagnostic timeout.
The broker retains accepted persistent messages in `rabbitmq_data`. Recovering
a missed publication requires manual reconciliation. A dead-letter replay keeps
the original event ID.

V15 adds `evento_mensageria_processado` with the inherited `DefaultEntity`
audit columns and a foreign key to `pedido` with cascading deletion. The
foreign-key index supports cleanup of an order's claims. There is no backfill
and no change to existing tables. The V14 API can run against the V15 schema
with its Flyway startup migration disabled for rollback. Migration DDL
creates a new table and index and briefly locks the referenced `pedido` table
to register the foreign key. [Installation and recovery](../DEPLOY_VPS_LOCAL.md#rabbitmq-order-audits)
