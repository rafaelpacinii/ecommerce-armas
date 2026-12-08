# EcommerceArmas — Complete 3NF Domain, Behavioral & Relational Models (`V1`–`V4`)

Canonical UML 2.5 and PostgreSQL 3NF modeling suite for `ecommerce-armas`, aligned with [Authoritative Business Rules (`docs/BUSINESS_RULES.md`)](../BUSINESS_RULES.md) and Unitins Requirements Engineering guidelines.

V7 adds `convite_administrador` (email, issuing administrator, keyed code digest, expiry and remaining attempts) and `anexo_privado` (storage reference, order and uploader). The original diagrams describe the V1–V4 schema. [Migration](../../api/src/main/resources/db/migration/V7__identity_enrollment_and_private_uploads.sql)

## 1. PlantUML Sources & Rendered PNGs

- **Master 3NF Class Diagram (34 classes/interfaces + 36 Enums + all 6 UML relationships):** [diagrama-de-classes.puml](diagrama-de-classes.puml) (`diagrama-de-classes.png`)
- **Subsystem Class Views (High-Legibility Zoomed Slices):**
  1. Users, Persons (`JOINED`), Customers & Administrators: [classes-01-usuarios-pessoas.puml](classes-01-usuarios-pessoas.puml) (`classes-01-usuarios-pessoas.png`)
  2. Firearm Engineering Catalog & Serialized Vault: [classes-02-catalogo-belico.puml](classes-02-catalogo-belico.puml) (`classes-02-catalogo-belico.png`)
  3. PCE Logistics & 2-Stage SINARM/SIGMA Compliance: [classes-03-logistica-compliance.puml](classes-03-logistica-compliance.puml) (`classes-03-logistica-compliance.png`)
  4. Transactional Orders, Stripe Gateway & Reviews: [classes-04-pedidos-stripe.puml](classes-04-pedidos-stripe.puml) (`classes-04-pedidos-stripe.png`)
- **PostgreSQL 16 3NF Relational (IE) Diagram:** [banco-de-dados.puml](banco-de-dados.puml) (`banco-de-dados.png`)
- **Use Case Diagram:** [casos-de-uso.puml](casos-de-uso.puml) (`casos-de-uso.png`)
- **Swimlane Activity Diagram (Legal PCE Purchase & CRAF/GT Flow):** [fluxo-atividades-compliance.puml](fluxo-atividades-compliance.puml) (`fluxo-atividades-compliance.png`)
- **Dynamic Sequence Diagram (Checkout, Stripe Webhook & Serial Allocation):** [sequencia-compra-legal.puml](sequencia-compra-legal.puml) (`sequencia-compra-legal.png`)
- **Angular Navigation & Route Guard Diagram:** [diagrama-navegacao.puml](diagrama-navegacao.puml) (`diagrama-navegacao.png`)

## 2. Coverage of All 6 UML Relationship Types

1. **Generalization (`<|--`):** `DefaultEntity <|-- ...` and `@Inheritance(JOINED)` `Pessoa <|-- Cliente` / `Pessoa <|-- Administrador`.
2. **Composition (`*--`):** Strong lifecycle ownership (`Pessoa *-- TelefonePessoa`, `Cliente *-- Endereco`, `Cliente *-- CredencialHabilitacao`, `Arma *-- ImagemArma`, `Pedido *-- ItemPedido`, `Pedido *-- ProcessoConformidade`, `ProcessoConformidade *-- DocumentoConformidade`).
3. **Aggregation (`o--`):** Weak whole-part grouping (`UnidadeRetirada o-- Administrador`, `CategoriaArma o-- Arma`, `Arma o-- ExemplarArma`, `TransportadoraPce o-- Estado`).
4. **Association (`--` / `-->`):** Structural links with explicit role names and multiplicities (`Pessoa "1" -- "1" Usuario`, `Cliente "1" <-- "0..*" Pedido`, `Administrador` auditing `ProcessoConformidade`, `NotaFiscalPedido`, `GuiaTrafegoLogistica`, and `AlocacaoExemplarPedido`).
5. **Realization (`..|>`):** `StripePagamentoGateway ..|> PagamentoGateway`, `SimuladorPagamentoGateway ..|> PagamentoGateway`, `ValidadorFormatoSinarmSigma ..|> ValidadorDocumentoLegal`.
6. **Dependency (`..>`):** Explicit typed usage of all 36 `<<enumeration>>` types persisted via integer IDs and JPA `AttributeConverter`s.
