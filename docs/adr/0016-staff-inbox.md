# ADR 0016 — Transactional staff inbox

Accepted on 2026-12-12.

The inbox covers numeric orders and customer credentials. Domain services insert
notifications in the same transaction as the change. CDI publishes an invalidation
after commit to a process-local Mutiny stream. Heartbeats run every 20 seconds.
Browser requests use the in-memory access token. The stream carries no customer
data. REST reads and receipt writes resolve current module grants on every request.

A failed stream retries with exponential backoff from 1 to 60 seconds. Every 30
seconds the shell reconciles the shared PostgreSQL inbox and current queue. This
also catches changes made on other replicas. The existing RabbitMQ order audit
continues independently. It does not fan out live invalidations between replicas.

V18 adds empty tables. Each notification references one order or customer.
Read receipts have a composite key so repeated writes are idempotent.
The primary key supports recent-first retrieval. Foreign key indexes support
parent deletes. Creating foreign keys briefly locks referenced tables. No
historical order or credential is rewritten. Existing pending items are visible
through live queries without replaying past notifications.

Back up PostgreSQL before migration. Older binaries ignore the new tables and
do not write events. Deploy web and API together because the customer guide
submission now records both rows in one request. Refresh old browser sessions.
Prefer a corrective migration for schema issues. Restoring the backup requires
a maintenance window and reconciliation of later writes.
