# EcommerceArmas — Data model and UML diagrams

The relational and class views document the numeric-ID model and its Flyway
baseline. The behavioral views document the current catalog and portal
experience, including the separate UUID-based catalog order workflow. Use the
[system state](../SYSTEM_STATE.md), [business rules](../BUSINESS_RULES.md) and
[catalog order module decision](../adr/0009-catalog-order-module-naming.md) to
interpret their scope.

The behavioral diagrams cover enrollment, the `/como-funciona` account
checklist, and the status of the owner's existing test orders. Source
diagrams and rendered SVGs show the same routes and states.

## 1. Sources and rendered diagrams

| Diagram | PlantUML source | Rendered SVG |
| --- | --- | --- |
| Master class diagram | [Source](diagrama-de-classes.puml) | [SVG](diagrama-de-classes.svg) |
| Users, customers and administrators | [Source](classes-01-usuarios-pessoas.puml) | [SVG](classes-01-usuarios-pessoas.svg) |
| Catalog and inventory | [Source](classes-02-catalogo-belico.puml) | [SVG](classes-02-catalogo-belico.svg) |
| Logistics and document review model | [Source](classes-03-logistica-compliance.puml) | [SVG](classes-03-logistica-compliance.svg) |
| Orders, payments and reviews | [Source](classes-04-pedidos-stripe.puml) | [SVG](classes-04-pedidos-stripe.svg) |
| Relational schema baseline | [Source](banco-de-dados.puml) | [SVG](banco-de-dados.svg) |
| Use cases | [Source](casos-de-uso.puml) | [SVG](casos-de-uso.svg) |
| Account progress and test-order tracking activity | [Source](fluxo-atividades-compliance.puml) | [SVG](fluxo-atividades-compliance.svg) |
| Account and test-order tracking sequence | [Source](sequencia-compra-legal.puml) | [SVG](sequencia-compra-legal.svg) |
| Angular navigation and route guards | [Source](diagrama-navegacao.puml) | [SVG](diagrama-navegacao.svg) |

Later schema changes are recorded by Flyway. [V7](../../api/src/main/resources/db/migration/V7__identity_enrollment_and_private_uploads.sql)
adds invitations and private attachments. [V9](../../api/src/main/resources/db/migration/V9__academic_order_simulator.sql)
adds the catalog order tables. [V10](../../api/src/main/resources/db/migration/V10__storefront_stripe_test_checkout.sql)
links hosted test sessions, and [V11](../../api/src/main/resources/db/migration/V11__unpublish_demonstration_products.sql)
leaves the seeded catalog unpublished.

[V15](../../api/src/main/resources/db/migration/V15__mensageria_rabbitmq_eventos.sql)
adds `EventoMensageriaProcessado`. A numeric `Pedido` can have multiple
processed event records. Each record belongs to one order and is unique by
`(evento_id, fila)`. The foreign key removes these records with their order.

The two specification PDFs at the repository root are historical sources for
the local validation workflow. The attached
`docs/others/especificacao_ecommerce_armas_brasil.md` is a product brief with a
proposed external operating model. The [system state](../SYSTEM_STATE.md)
records which behavior the application implements.

## 2. Coverage of All 6 UML Relationship Types

1. **Generalization (`<|--`):** `DefaultEntity <|-- ...` and `@Inheritance(JOINED)` `Pessoa <|-- Cliente` / `Pessoa <|-- Administrador`.
2. **Composition (`*--`):** Strong lifecycle ownership (`Pessoa *-- TelefonePessoa`, `Cliente *-- Endereco`, `Cliente *-- CredencialHabilitacao`, `Arma *-- ImagemArma`, `Pedido *-- ItemPedido`, `Pedido *-- ProcessoConformidade`, `ProcessoConformidade *-- DocumentoConformidade`).
3. **Aggregation (`o--`):** Weak whole-part grouping (`UnidadeRetirada o-- Administrador`, `CategoriaArma o-- Arma`, `Arma o-- ExemplarArma`, `TransportadoraPce o-- Estado`).
4. **Association (`--` / `-->`):** Structural links with explicit role names and multiplicities (`Pessoa "1" -- "1" Usuario`, `Cliente "1" <-- "0..*" Pedido`, `Administrador` auditing `ProcessoConformidade`, `NotaFiscalPedido`, `GuiaTrafegoLogistica`, and `AlocacaoExemplarPedido`).
5. **Realization (`..|>`):** `StripePagamentoGateway ..|> PagamentoGateway`, `SimuladorPagamentoGateway ..|> PagamentoGateway`, `ValidadorFormatoSinarmSigma ..|> ValidadorDocumentoLegal`.
6. **Dependency (`..>`):** Explicit typed usage of all 36 `<<enumeration>>` types persisted via integer IDs and JPA `AttributeConverter`s.

V8 adds `desafio_email` with one current challenge per user and purpose. Each challenge stores a keyed token digest, issuance and expiration times, and consumption status. Access challenges additionally store a keyed code digest and remaining guesses. The invitation records whether its code was delivered by email. [Migration](../../api/src/main/resources/db/migration/V8__account_email_challenges.sql)

## V16 staff authorization extension

```mermaid
classDiagram
    Administrador "1" *-- "0..8" AdministradorPermissao
    ConviteAdministrador "1" *-- "0..8" ConvitePermissao
    AdministradorPermissao --> PermissaoAdministrativa
    ConvitePermissao --> PermissaoAdministrativa
    class Administrador {
        +isAdministradorGeral() boolean
    }
    class PermissaoAdministrativa {
        <<enumeration>>
        PEDIDOS_COMPLIANCE
        CLIENTES_CREDENCIAIS
        CATALOGO_ARMAS
        COFRE_EXEMPLARES
        TABELAS_REFERENCIA
        LOGISTICA
        COMERCIAL_CUPONS
        EQUIPE_ACESSOS
    }
```

The association tables use the owner key and module ID as a composite primary
key. The administrator mapping uses a JPA element collection.

## V17 inventory lifecycle

An order item temporarily reserves multiple units. Each unit can have many
historical invoice allocations and one open allocation. The ledger is a SQL
table read through a projection. [Migration and recovery](../adr/0014-serialized-inventory.md)

## V18 staff inbox

```mermaid
classDiagram
    DefaultEntity <|-- NotificacaoAdmin
    Pedido "0..1" <-- "0..*" NotificacaoAdmin
    Cliente "0..1" <-- "0..*" NotificacaoAdmin
    NotificacaoAdmin "1" *-- "0..*" NotificacaoAdminLeitura
    Administrador "1" <-- "0..*" NotificacaoAdminLeitura
    class NotificacaoAdminLeitura {
        administrador_id
        notificacao_id
        lida_em
    }
```

Exactly one target is required. The receipt table is a database association
written through the notification repository. See [ADR 0016](../adr/0016-staff-inbox.md).
