# Modeling coverage audit — 2026-12-10

The working tree implements substantial portions of all ten diagrams. Each
diagram contains at least one absent element, divergent contract or conditional
path. The diagrams describe two order modules with different identifiers,
persistence and workflows. The most visible mismatch is the **Como funciona**
guide, which reads numeric-order history while the activity and sequence
diagrams describe the UUID catalog-order history.

## Findings

1. **The account guide uses two different API modules.** The checklist reads
   eligibility through the catalog-order client and also loads the customer
   profile. The history below it uses `PedidoApiService.paginaMeusPedidos`
   and `/pedidos/me/pagina`. Its links and status labels come from the numeric
   order record. The UUID order list and detail remain available in the account
   area through `/compras`. The activity diagram also models a sequential
   eligibility/history flow, while the guide loads history independently and
   omits it in contextual product view.
   [Guide implementation](../web/src/app/components/storefront/como-funciona/como-funciona.ts#L119) ·
   [Numeric history client](../web/src/app/services/pedido-api.service.ts#L72) ·
   [UUID client](../web/src/app/services/compras-api.service.ts#L43)
2. **The class and relational views contain elements from the numeric model
   alongside behavior found only in the UUID module.** The numeric schema has
   no `acessorio` table or accessory item reference. The drawn numeric order
   differs in document versioning, allocation history,
   scheduling and event metadata. The UUID module has its own reference
   versions, event history and appointment state in `sim_*` tables. Those
   features do not establish equivalent numeric-domain fields.
   [Structural matrix](audit/2026-12-10-modeling-structural-matrix.md) ·
   [UUID schema](../api/src/main/resources/db/migration/V9__academic_order_simulator.sql) ·
   [Module decision](adr/0009-catalog-order-module-naming.md)
3. **Identity and favorites have concrete schema drift.** `Usuario.senhaHash`
   and `usuario.senha_hash` are absent following V6. Credentials are managed
   by Keycloak and local `trocaSenhaObrigatoria` remains mapped. Favorites
   belong to the required numeric `cliente_id` with a uniqueness constraint
   on customer and item. The drawings show optional customer ownership and
   an identity-subject key.
   [Migration V6](../api/src/main/resources/db/migration/V6__migracao_keycloak_sem_senha_local.sql#L14) ·
   [User mapping](../api/src/main/java/br/unitins/tp2/model/Usuario.java) ·
   [Favorite mapping](../api/src/main/java/br/unitins/tp2/model/Desejo.java) ·
   [Favorite database definition](../api/src/main/resources/db/migration/V2__catalogo_belico_3nf_e_exemplares.sql#L200)
4. **Some browser URLs are compatibility entries.** Personal data is at
   `/minha-conta/dados-pessoais` and contains the customer password form.
   There is no standalone customer `/alterar-senha` route. Account order
   details are under `/minha-conta`. The older `/meus-pedidos/:id` redirects.
   Acknowledging the storefront notice dismisses it on the current route.
   [Account routes](../web/src/app/resolvers/minha-conta.routes.ts) ·
   [Redirects](../web/src/app/resolvers/rotas-compatibilidade.ts) ·
   [Notice](../web/src/app/layouts/storefront-layout/storefront-layout.ts)
5. **The numeric schema drawing covers a baseline.** Of 40 drawn tables,
   39 exist after V13. Ten tables in the resulting schema have no block in the
   diagram. Invitations, email challenges, private attachments and UUID
   catalog orders account for those omissions. The new webhook-processing
   enum member is represented in V7 and Java, and omitted by the class views.
   [Schema matrix](audit/2026-12-10-modeling-structural-matrix.md#schema-elements-outside-the-drawing) ·
   [Webhook enum](../api/src/main/java/br/unitins/tp2/model/StatusProcessamentoWebhook.java) ·
   [Migration V7](../api/src/main/resources/db/migration/V7__identity_enrollment_and_private_uploads.sql)

## Diagram coverage

Counts below refer to diagram occurrences. Repeated declarations in separate
views are counted in each view. Exact label differences, including shorter
enum display strings, count as drift. A partial relationship typically has
the mapped connection but lacks a demonstrated UML cardinality or lifecycle
guarantee.

| Diagram | OK | Drift | Missing | Partial | Main finding |
| --- | ---: | ---: | ---: | ---: | --- |
| Master classes | 599 | 91 | 18 | 14 | The diagram contains future-state numeric fields and associations, mismatched labels and method signatures. Its legend says 27 enums while it declares 36. |
| Users and people | 130 | 9 | 1 | 4 | Password hash was removed. Some relationships show stronger minimum cardinalities. |
| Catalog and inventory | 192 | 18 | 6 | 1 | The accessory type has no counterpart. The numeric reservation enum and timing differ. |
| Logistics and compliance | 124 | 40 | 5 | 2 | Several names and validator signatures differ. Numeric document revision lineage is absent. |
| Orders and payments | 163 | 21 | 13 | 6 | Numeric scheduling, accessory lines and event fields diverge. Several contracts belong to the separate UUID workflow. |
| Relational schema | 479 | 16 | 24 | 13 | 39 of 40 drawn tables exist. Main differences concern columns, keys and participation bounds. |
| Use cases | | | | | All 15 user-facing use cases have a counterpart. Reference submission uses managed samples and staff scope varies by role. |
| Navigation | | | | | The major screens exist. Password placement, canonical paths and a guide transition differ. |
| Activities | | | | | Checklist actions exist. The order-history source and branch structure differ. |
| Sequence | | | | | The UUID detail, test gateway and reference-review interactions exist. The guide's list uses a different service and schema. |

[Structural matrix by element](audit/2026-12-10-modeling-structural-matrix.md) ·
[Behavioral matrix by element](audit/2026-12-10-modeling-behavioral-matrix.md)

## Behavioral notes attached to the structural diagrams

| Note | Evidence and assessment |
| --- | --- |
| Document resubmission in the [master](modelagem/diagrama-de-classes.puml#L940), [logistics](modelagem/classes-03-logistica-compliance.puml#L244) and [database](modelagem/banco-de-dados.puml#L690) diagrams | The depicted lineage fields and corresponding numeric self-FK are absent. The UUID reference records persist a version and decision separately. [Numeric service](../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java#L403) · [UUID service](../api/src/main/java/br/unitins/tp2/service/PedidoCatalogoService.java#L245) |
| Mixed order lines in the [master](modelagem/diagrama-de-classes.puml#L947) and [order](modelagem/classes-04-pedidos-stripe.puml#L287) diagrams | Numeric items have a required product FK. The alternative accessory reference and exclusive-choice check are absent. [Item mapping](../api/src/main/java/br/unitins/tp2/model/ItemPedido.java) |
| Scheduling and fulfillment presentation in the [master](modelagem/diagrama-de-classes.puml#L951) and [order](modelagem/classes-04-pedidos-stripe.puml#L291) diagrams | Numeric dossiê reads order and compliance state. The numeric appointment field is absent. Scheduling and the corresponding mode-specific history are implemented in the UUID module. [Numeric dossiê](../web/src/app/components/storefront/customer-portal/pedido-dossie.ts) · [UUID service](../api/src/main/java/br/unitins/tp2/service/PedidoCatalogoService.java#L168) |
| Reservation and stock projection in the [master](modelagem/diagrama-de-classes.puml#L957), [catalog](modelagem/classes-02-catalogo-belico.puml#L296), [order](modelagem/classes-04-pedidos-stripe.puml#L297) and [database](modelagem/banco-de-dados.puml#L685) diagrams | Numeric checkout already changes the quantity, and serial allocation is a distinct later operation. The drawn allocation release column and partial unique index are absent in the numeric schema. The UUID module uses a separate stock representation. [Numeric checkout](../api/src/main/java/br/unitins/tp2/service/PedidoComplianceService.java#L145) · [UUID repository](../api/src/main/java/br/unitins/tp2/repository/PedidoCatalogoRepository.java) |
| [Master class legend](modelagem/diagrama-de-classes.puml#L930) and [database legend](modelagem/banco-de-dados.puml#L679) | The six UML relationship forms are present as notation. Several composition/aggregation claims go beyond the Java mapping or SQL participation bounds. The shared audit-column statement has exceptions for operational tables and is summarized rather than repeated on each table. |

## Validation and scope

- Reviewed the current working tree, including uncommitted files. The scope is
  traceability from the ten PlantUML sources to their SVGs, Java/JPA, Angular,
  REST routes and PostgreSQL schema. No feature, migration or diagram was
  edited for this audit.
- Applied V1–V13 in order using a temporary PostgreSQL **18.6** single-user
  instance. Queried the catalog for column types, nullability, constraints,
  indexes and FKs. The project targets PostgreSQL 16. The disposable run checks
  the SQL outcome on 18.6 and does not verify a deployed Flyway history or JPA
  startup against 16.
- Parsed all ten SVGs as XML. Embedded PlantUML in the four behavioral SVGs
  matches the text of the sources. For the six structural SVGs, compared
  rendered node identifiers, member labels and relationship endpoints. All
  expected labels and endpoint pairs were present. That comparison does not
  establish graphical equivalence at the level of rendering geometry.
- Angular production build passed. Vitest passed all 76 tests in 20 files,
  including account navigation, authentication, the guide, carts and order
  detail. These are local tests with fixtures.
- Docker socket access was denied. Live API, Keycloak, SMTP, Stripe and
  PostgreSQL 16 integration were not verified. The governance check reports the
  pre-existing context-budget overrun in `TASK.md`.
