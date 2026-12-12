# EcommerceArmas — Authoritative Business Rules Specification (`BR-*`)

This document is the **single authoritative catalog of business rules** for the `ecommerce-armas` regulated firearm e-commerce platform (`v1.0.0`, Flyway `V1`–`V4`). It governs `api/`, `web/`, `deploy/`, and [docs/modelagem/README.md](modelagem/README.md).

> **MANDATORY AI GOVERNANCE LOCK:** Every AI coding agent **MUST** consult this file before modifying any migration, JPA entity, repository, service, DTO, REST contract, or Angular workflow. **No agent may override, relax, delete, bypass, or invent any `BR-*` rule without explicit prior authorization from the user.**

---

## 0. Governance Protocol (`BR-GOV`)

| ID | Rule & Enforcement |
| :--- | :--- |
| **`BR-GOV-01`** | **Authoritative Precedence:** `docs/BUSINESS_RULES.md`, [AGENTS.md](../AGENTS.md), [docs/CONVENTIONS.md](CONVENTIONS.md), and [docs/modelagem/README.md](modelagem/README.md) define canonical domain invariants. |
| **`BR-GOV-02`** | **Pre-Implementation Verification:** Agents must verify alignment with `diagrama-de-classes.puml` and `banco-de-dados.puml` before altering schema, entities, or endpoints. |
| **`BR-GOV-03`** | **Prior User Approval Lock:** Agents are strictly forbidden from weakening, removing, or reinterpreting any `BR-*` rule on their own initiative; stop, cite the `BR-*` ID, explain impact, and request approval. |

---

## 1. Identity, Users, Roles & Ownership (`BR-IAM`)

| ID | Rule & Enforcement |
| :--- | :--- |
| **`BR-IAM-01`** | **Single-Store Scope:** Unified single-store inventory; never introduce `tenant_id`. |
| **`BR-IAM-02`** | **3NF Person & User Hierarchy:** `Pessoa` (`@Inheritance(JOINED)`) is specialized into `Cliente` and `Administrador` and associated `1:1` with `Usuario` (`emailLogin`, immutable OIDC subject, `statusConta`, `trocaSenhaObrigatoria`, `Set<PerfilUsuario>`). |
| **`BR-IAM-03`** | **Asymmetric JWT RSA PKCS#8:** Keycloak signs access tokens and the API validates the configured realm keys, issuer and audience. Self-registration (`POST /auth/cadastro`) assigns `PerfilUsuario.CLIENTE (3)` only. |
| **`BR-IAM-04`** | Installation-specific first administrator. Existing administrators invite staff using single-use expiring codes. Staff choose a permanent password during enrollment. |
| **`BR-IAM-05`** | **Strict Subject Ownership:** Customer endpoints (`/clientes/me`, `/pedidos`, `/pedidos/me`, `/desejos`) resolve the authenticated `Usuario`/`Cliente` strictly from JWT `sub`/`upn`, rejecting cross-user IDOR with `403`/`404`. |

---

## 2. Brazilian Firearm Legislation & Format Validations (`BR-LEG`)

| ID | Rule & Enforcement |
| :--- | :--- |
| **`BR-LEG-01`** | **Restricted Storefront Notice (Art. 33 Lei 10.826/2003 & Dec. 11.615/2023):** Storefront requires explicit legal/age declaration gate before browsing commercial catalog offers. |
| **`BR-LEG-02`** | **Minimum Legal Age:** Buyers in civilian or CAC categories (`CategoriaAdquirente` `1..6`) must be **at least 25 years old** on checkout date. Active security agents (`7`) and military personnel (`8`) must be **at least 18 years old** with a registered functional credential. |
| **`BR-LEG-03`** | **Caliber & Energy Legal Classification (Dec. 11.615/2023 & Dec. 12.345/2024):** Handguns `<= 407 J`, repeating rifled long guns `<= 1620 J`, rimfire semi-auto long guns `<= .22 LR`, and repeating/single-shot smoothbore shotguns `<= 12 GA` are `USO_PERMITIDO (1)`; higher energy or centerfire semi-auto long guns/shotguns are `USO_RESTRITO (2)`. |
| **`BR-LEG-04`** | **Buyer Profile vs. Restricted Use Gate:** `USO_RESTRITO (2)` firearms can only be purchased by eligible profiles listed in `arma_perfil_adquirente` (e.g., Level 3 high-performance sport shooter, hunter per norm, security agent, military). `CIDADAO_POSSE_SINARM (1)` is strictly restricted to `USO_PERMITIDO (1)`. |
| **`BR-LEG-05`** | **Deterministic Document Format Validation:** Backend validates Mod-11 check digits on `CPF` (`11` digits), `CNPJ` (`14` digits), and `Chave NF-e` (`44` digits), plus structural patterns and `dataValidade >= hoje` on `CR`, `Autorização de Aquisição` (`^(SINARM\|SCAC\|SIGMA)-[0-9]{4}-[0-9]{6,10}$`), `CRAF` (`^(CRAF-)?[0-9]{8,14}$`), and `Guia de Tráfego` (`^GT-(PF\|CAC\|EB)-[0-9]{4}-[0-9]{6,10}$`). |

---

## 3. 3NF Firearm Catalog & Serialized Vault (`BR-CAT`)

| ID | Rule & Enforcement |
| :--- | :--- |
| **`BR-CAT-01`** | **Normalized Engineering Entities:** `Marca`, `Pais`, `CategoriaArma`, `Calibre`, `MaterialConstrucao`, `AcabamentoSuperficial`, and `SistemaMira` are independent 3NF entities with `@Version` optimistic locking and case-insensitive uniqueness. |
| **`BR-CAT-02`** | **Serialized inventory.** Only available units count toward stock. Checkout reserves specific units for each order item. Invoicing confirms or replaces them with available units of the same model and snapshots their unique serials. See [unit lifecycle](#unit-lifecycle). |
| **`BR-CAT-03`** | **Deletion vs. Deactivation:** Catalog parents and any `Arma`/`ExemplarArma` referenced by commercial history use `ON DELETE RESTRICT` and must be deactivated (`ativo = false`), never hard-deleted. |
| **`BR-CAT-04`** | **Safe File Uploads:** Images (`PNG`, `JPEG`, `WEBP`) and compliance documents (`PDF`, `PNG`, `JPEG`) `<= 8 MiB` are verified by binary magic bytes and persisted in the configured `uploads.diretorio` volume (or R2 when enabled). |

---

## 4. Logistics PCE, Checkout, 2-Stage Compliance & Stripe (`BR-LOG` / `BR-CMP` / `BR-PAY`)

| ID | Rule & Enforcement |
| :--- | :--- |
| **`BR-LOG-01`** | **Prohibition of Postal/Common Couriers:** Correios and uncertified carriers are forbidden. Orders must use `ModalidadeEntregaPce`: (1) `RETIRADA_PRESENCIAL_UNIDADE`, (2) `RETIRADA_TERMINAL_AEREO_TECA` (ANAC RBAC 175), or (3) `ENTREGA_TRANSPORTADORA_CR_PCE` (`TransportadoraPce` with active `numeroCrExercito`, `validadeCrExercito >= hoje`, approved security plan, and UF coverage in `transportadora_pce_uf`). |
| **`BR-CMP-01`** | **Mandatory Two-Stage Compliance Before Release:** No firearm may transition to `PRONTO_PARA_RETIRADA` or `EM_TRANSITO_PCE` without: (Stage 1) approved `Pagamento` + approved `AUTORIZACAO_AQUISICAO` -> (Invoicing) allocated `ExemplarArma` serial number + `NotaFiscalPedido` (44-digit NF-e) + 48h sale notification timestamp -> (Stage 2) approved `CERTIFICADO_REGISTRO_CRAF` + valid `GuiaTrafegoLogistica` matching the allocated serial number and unloaded (`armaDesmuniciadaConfirmada = true`) declaration. |
| **`BR-CMP-02`** | **Titular-Only Handover:** Final transition to `ENTREGUE_AO_TITULAR` requires recording `recebedorNomeTitular` and `recebedorCpfVerificado` matching `Cliente.cpf`. |
| **`BR-PAY-01`** | **Authoritative BigDecimal & Stripe Cents:** Server computes `subtotal`, `valorDesconto`, `frete`, `valorSeguroPce`, and `total` using `BigDecimal(scale=2, HALF_UP)` and converts to exact integer `valorCentavos` for Stripe `PaymentIntent`. |
| **`BR-PAY-02`** | **Zero Card Data on Server & Signed Webhooks:** The academic profile uses a provider-supplied test payment method and accepts no card data. `/webhooks/stripe` verifies `Stripe-Signature` HMAC-SHA256 and deduplicates `(provedor, evento_externo_id)` in `evento_webhook_pagamento`. Unpaid orders past `expiraPagamentoEm` restore `Arma.quantidadeEstoque` exactly once. |

Local validation uses synthetic test records. Document review checks file format, record consistency and dates. Stripe settlement in the current environment is limited to signed sandbox events.

## 5. Catalog orders in the test environment

The catalog order workflow has its own seeded products and stock. Payment confirmation reserves stock in one transaction. New orders require published products in that catalog. Unpublished products remain in existing records and cannot be reserved or paid again through a new payment request. A correction retains the prior reference file and reason. The approved first reference file generates one internal receipt without fiscal validity. The second approval unlocks the selected completion mode in the application. Customer and team views share the same order history. When the storefront uses hosted Stripe Checkout, a signed test event must match the persisted checkout session and amount before payment can reserve stock. [Current module layout](adr/0009-catalog-order-module-naming.md)

The account guide presents existing customer account checks and owner-scoped
test-order status. Its checklist is informational. The authority for account
access, order access and state transitions remains with the API.

## Unit lifecycle

Under BR-CAT-02, numeric checkout changes DISPONIVEL to RESERVADO_CHECKOUT
atomically. A shortage rejects the entire order. Expiration, cancellation and
refund before invoicing release reservations. At invoicing, the selected units
become ALOCADO_NF_EMITIDA and replaced reservations become DISPONIVEL.
Delivery records ENTREGUE_TITULAR. The existing compliance gates still apply.

After invoicing and before delivery, a fiscal cancellation protocol or return
invoice key plus a reason closes the allocation and records the event. Units
enter BLOQUEADO_AUDITORIA for inspection. A financial refund alone leaves
invoiced units in custody. Staff may switch only between DISPONIVEL and
BLOQUEADO_AUDITORIA with a reason. Model, serial, batch and year remain fixed
after the first reservation or allocation. All transitions enter the immutable
movement history. See [ADR 0014](adr/0014-serialized-inventory.md).
