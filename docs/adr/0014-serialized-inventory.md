# 0014. Reserve individual inventory units at checkout

Accepted on 2026-12-12 under BR-CAT-02.

Numeric orders previously decremented an editable counter and selected units
only during invoicing. This allowed a positive storefront balance without any
available units. V17 removes the counter. Hibernate maps the read-only
`quantidadeEstoque` projection to a stable SQL count of status 1, using the
existing model/status index. The separate catalog order module is unchanged.

Checkout locks models by ascending ID and selects available units by ID with
`FOR UPDATE SKIP LOCKED`. Insufficient units roll back the whole transaction.
A nullable reservation points to the order item only during status 2.
Invoicing locks the selected units, validates model, quantity and ownership,
releases substitutions and persists the serial snapshots. Composite foreign
keys include the model in each link. A partial unique index limits a unit to
one open allocation. Fiscal reversal closes rows in place and quarantines the
units. Financial refunds remain separately authorized.

The append-only ledger stores initial state and each service transition in
the same transaction. Its index supports newest-first history and identity
checks after release. Direct SQL writers must not modify inventory outside
this workflow. V17 captures an opening balance, without reconstructing past
movements unavailable in V16.

## Deployment and recovery

Back up PostgreSQL and stop old writers during the upgrade. Schema locks,
validation and backfill can block writes. The removed column and new required
allocation key make mixed V16/V17 writers incompatible. Existing invoices keep
their snapshots. Pending uninvoiced items receive units in item ID order.
Insufficient units, inconsistent allocations and unlinked legacy reservations
abort migration. Reconcile the reported data before retrying. Never invent
serials to cover a shortfall. After deployment prefer a forward migration.
Restoring the backup requires coordinated application rollback and reconciliation
of later writes. No downgrade script was tested.
