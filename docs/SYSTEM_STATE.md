# System state — implemented vs. planned scope

Ground truth for `ecommerce-armas` (`v1.0.0`). Consult before modifying backend
endpoints, migrations, VPS deployment or Angular screens.

## Catalog images

The homepage reads active brands from `/catalogo/filtros` on each visit. It displays the saved logo or the brand name when the image is missing or unavailable.

[ADR 0015](adr/0015-catalog-image-routing.md) covers MinIO seeding and public
routes. The model editor supports multi-file uploads, drag and keyboard
ordering, cover selection by position and removal before saving.

## Serialized inventory and feedback (V17)

[ADR 0014](adr/0014-serialized-inventory.md) describes checkout reservations,
the read-only inventory projection, fiscal reversal and movement history.
The Angular shell queues action results in a native dialog. See the
[HTTP and UI contracts](FRONTEND_HANDOFF.md#serialized-inventory-and-feedback-v17).

## December 2026 remediation

V7 introduced order-bound private uploads and administrator invitations. Keycloak manages passwords. The Angular client implements two-step login and staff activation. Payment processing accepts Stripe test events, and recovery scripts cover both databases and both local storage volumes. See the [local deployment guide](DEPLOY_VPS_LOCAL.md) for first installation and upgrade instructions.

## Historical baseline implemented in `v1.0.0` (Backend, Database & VPS Infrastructure)

- **3NF Relational Schema (`V1`–`V4`):** Complete PostgreSQL 16 schema covering `Pessoa` (`JOINED` `Cliente`/`Administrador`), `Usuario` (`PBKDF2WithHmacSHA256` 600k iterations), IBGE localities, 3NF firearm engineering (`Pais`, `Marca`, `CategoriaArma`, `Calibre`, `MaterialConstrucao`, `AcabamentoSuperficial`, `SistemaMira`, `Arma`, `ExemplarArma`, `ImagemArma`), PCE logistics (`TransportadoraPce`, `UnidadeRetirada`), 2-stage SINARM/SIGMA compliance (`ProcessoConformidade`, `DocumentoConformidade`, `NotaFiscalPedido`, `GuiaTrafegoLogistica`), transactional orders (`Pedido`, `ItemPedido`, `AlocacaoExemplarPedido`, `Cupom`, `EventoPedido`), and Stripe payments (`Pagamento`, `EventoWebhookPagamento`).
- **Bootstrap Administrator (`V4`):** Idempotent initial admin `admin@ecommerce-armas.local` with `troca_senha_obrigatoria = true`.
- **REST API & Gateways (`api/`):** Auth/JWT RSA PKCS#8, public technical catalog & facets, admin 3NF CRUDs, serialized vault management, Mod-11/PCE document validation, transactional checkout, Stripe `PaymentIntent` + HMAC webhook verification + offline dev/test simulator, 2-stage compliance workflow, and persistent volume/R2 uploads.
- **Local Production VPS Stack (`docker-compose.yml` & `deploy/`):** Private Docker network, Nginx reverse proxy exposing only `${HTTP_PORT:-80}:80` (`/` SPA + `/api/*` backend), multi-stage non-root Quarkus container, unexposed PostgreSQL (`pg_isready`), `/run/secrets/` JWT RSA PKCS#8 keys, named volumes (`postgres-data`, `uploads-data`), `setup-vps.sh`, and `backup-db.sh`.
- **Frontend Workspace Shell (`web/`):** Angular 22.2 standalone shell, runtime `/api` vs `http://localhost:8080` config, Nginx reverse-proxy container, and TypeScript models in `web/src/app/models/` ready for parallel UI implementation.

## Parallel Frontend Track (`web/` UI Screens)

- Full storefront screens (Legal Gate modal, Home, Catalog filters, Weapon detail), Customer Portal (Profile/CR, Safe-Storage Addresses, Checkout + Stripe Elements, Order Compliance Dossier upload), and Admin/Armorer Portal are documented in [FRONTEND_HANDOFF.md](FRONTEND_HANDOFF.md) for parallel frontend execution.

## Account and media update (8 December 2026)

The customer portal edits occupation and telephone contacts with a version check, paginates the owner's history and removes saved addresses and favorites. The staff customer directory searches and paginates summary rows and loads personal data on demand. Administrators can edit contacts. Submitted credentials are retained. Staff can preview images and download originals by association in the administration area. The API automatically removes aged, unreferenced public uploads from S3 and the local volume after reserving their keys. The original V2 schema provides the reservation table. [HTTP and UI contracts](FRONTEND_HANDOFF.md) · [Storage and concurrency](others/cloudflare-r2.md)


Browser record links use category slugs, business order codes, existing
catalog order UUIDs or stable record references. Numeric links remain
compatible. Reads by order code use the existing owner and staff boundaries.
[Route reference decision](adr/0010-stable-browser-route-references.md)


Administrative editors, staff invitations, customer addresses and review
creation have dedicated URLs. Customer data is read on demand by the
administrative and compliance profiles. Contact changes require the
administrator role. Numbered list endpoints clamp stale page requests.
The catalog resolves readable filter slugs and keeps its page and page size in
the URL. The confidential Keycloak client provisions identities using its
realm-scoped service account grants.


Administrative lists use the available width, restore page and shareable
filters from the URL, and link to records by readable slugs. Active switches
check the record version and preserve the existing lifecycle states. Customer
activation is limited to administrators. [Administrative contracts](FRONTEND_HANDOFF.md#administrative-list-state-and-activation)

## Transactional email and account profiles

The administrator settings include a personal profile at `/admin/perfil`, accessible to the administrator and compliance roles. The application uses a configurable SMTP relay for invitations, sign-in by code or link, recovery and address confirmation. Flyway V8 adds the expiring, single-use challenge records. Keycloak continues to issue user tokens and manage passwords. The local deployment includes the new API and UI. The operator enables real delivery and grants by configuring SMTP and updating an existing realm. [Deployment configuration](DEPLOY_VPS_LOCAL.md#transactional-smtp-and-administrator-profile)

## Catalog orders and test payments

The catalog, checkout and order components live under their corresponding storefront and order areas. The customer history is under **Minha conta → Meus pedidos** and the staff queue is at `/admin/pedidos`. Both use the `/compras` API. Older `/loja` URLs remain available for client and webhook compatibility. Migration V9 adds the underlying tables and seeds the two fictional products. [Current module layout](adr/0009-catalog-order-module-naming.md)


Earlier orders retain their items and history. V11 leaves the seeded catalog unpublished. The review uses reference documents, and the internal receipt has no fiscal validity.
V13 withdraws the temporary V12 demonstration product and removes its seed
stock when no order references it. Flyway retains both versions.

Stripe hosted Checkout operates in test mode when configured. The cart opens hosted Checkout after order creation. Numeric orders select card or Pix before redirect. UUID orders select the method in Checkout. Pix availability depends on the Stripe account. Both flows prefill the account email, request Arsenal Legal branding, and accept signed paid Checkout events including async success. See [browser URLs](adr/0012-browser-route-segments.md). Migration V10 links each hosted session to its order. [Storefront and test checkout](adr/0007-storefront-test-checkout.md)

## Numeric-order messaging

New numeric orders publish a best-effort RabbitMQ event after commit. The
payment and stock queues add audit entries to the existing timeline. V15
records one successful claim per event and queue. Payment settlement and stock
reservation continue through their existing flows. [RabbitMQ decision](adr/0011-rabbitmq-order-event-messaging.md)

## Account progress

Enrollment continues at `/como-funciona`. Customers can leave the checklist
and reopen it from technical catalog records or **Minha conta**. The checklist
uses the authenticated account's recorded status for initial password,
profile, date of birth and enrollment confirmation. It marks the first pending
required step and explains the available action. The checklist also considers
the address and applicable credentials when profile data is available.
Optional email confirmation remains available in **Dados pessoais**. The
guide separates account status, catalog information, test-environment terms
and recent numeric-order records. The account history provides access to
both order modules. [Frontend contract](FRONTEND_HANDOFF.md#account-progress-and-test-orders) ·
[Behavioral diagrams](modelagem/README.md)

The attached `docs/others/especificacao_ecommerce_armas_brasil.md` describes a
proposed external operating model. Its payment, inventory, document, and
shipping proposals remain outside the current test deployment. Account
progress uses the existing endpoints, rules and schema.

## Staff permissions and storefront illustrations

V16 grants all eight modules to existing administrators. The team page lists
staff and edits grants. The API checks current grants on administrative routes,
including both order namespaces, private document access and catalog uploads.
The overview retains aggregate indicators and requires order access for the
priority queue. Catalog and vault forms have scoped lookup endpoints.
See [staff authorization](adr/0013-staff-module-permissions.md).

The home page renders five 4:3 SVGs from `/images/rito-legal/`. All stages
share a grid cell so changing the selection preserves the panel height.

## Guided submissions and staff inbox (V18)

Numeric order dossiers derive the form from the current stage. A submission
under review or approved blocks another of its type. Rejected files remain in
history. The customer guide endpoint now records the review document and guide
atomically. Credentials retain their owner, number and type on edit and return
to review. The four credential types used in eligibility checks require expiry.
The registration-only SINARM PF type accepts an omitted expiry.

[Staff inbox](adr/0016-staff-inbox.md) and [form audit](form-audit-v18.md).
