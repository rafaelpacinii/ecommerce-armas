# System state — implemented vs. planned scope

Ground truth for `ecommerce-armas` (`v1.0.0`). Consult before modifying backend
endpoints, migrations, VPS deployment or Angular screens.

## December 2026 remediation

V7 introduces order-bound private uploads and administrator invitations. Keycloak owns passwords. New installations receive operator-supplied credentials. The Angular client implements two-step login and staff activation. The academic payment flow accepts Stripe sandbox events, and the recovery scripts cover both databases and both local storage volumes. See the [deployment guide](DEPLOY_VPS_LOCAL.md) for first installation and upgrade instructions.

## Historical baseline implemented in `v1.0.0` (Backend, Database & VPS Infrastructure)

- **3NF Relational Schema (`V1`–`V4`):** Complete PostgreSQL 16 schema covering `Pessoa` (`JOINED` `Cliente`/`Administrador`), `Usuario` (`PBKDF2WithHmacSHA256` 600k iterations), IBGE localities, 3NF firearm engineering (`Pais`, `Marca`, `CategoriaArma`, `Calibre`, `MaterialConstrucao`, `AcabamentoSuperficial`, `SistemaMira`, `Arma`, `ExemplarArma`, `ImagemArma`), PCE logistics (`TransportadoraPce`, `UnidadeRetirada`), 2-stage SINARM/SIGMA compliance (`ProcessoConformidade`, `DocumentoConformidade`, `NotaFiscalPedido`, `GuiaTrafegoLogistica`), transactional orders (`Pedido`, `ItemPedido`, `AlocacaoExemplarPedido`, `Cupom`, `EventoPedido`), and Stripe payments (`Pagamento`, `EventoWebhookPagamento`).
- **Bootstrap Administrator (`V4`):** Idempotent initial admin `admin@ecommerce-armas.local` with `troca_senha_obrigatoria = true`.
- **REST API & Gateways (`api/`):** Auth/JWT RSA PKCS#8, public technical catalog & facets, admin 3NF CRUDs, serialized vault management, Mod-11/PCE document validation, transactional checkout, Stripe `PaymentIntent` + HMAC webhook verification + offline dev/test simulator, 2-stage compliance workflow, and persistent volume/R2 uploads.
- **Local Production VPS Stack (`docker-compose.yml` & `deploy/`):** Private Docker network, Nginx reverse proxy exposing only `${HTTP_PORT:-80}:80` (`/` SPA + `/api/*` backend), multi-stage non-root Quarkus container, unexposed PostgreSQL (`pg_isready`), `/run/secrets/` JWT RSA PKCS#8 keys, named volumes (`postgres-data`, `uploads-data`), `setup-vps.sh`, and `backup-db.sh`.
- **Frontend Workspace Shell (`web/`):** Angular 22.2 standalone shell, runtime `/api` vs `http://localhost:8080` config, Nginx reverse-proxy container, and TypeScript models in `web/src/app/models/` ready for parallel UI implementation.

## Parallel Frontend Track (`web/` UI Screens)

- Full storefront screens (Legal Gate modal, Home, Catalog filters, Weapon detail), Customer Portal (Profile/CR, Safe-Storage Addresses, Checkout + Stripe Elements, Order Compliance Dossier upload), and Admin/Armorer Portal are documented in [FRONTEND_HANDOFF.md](FRONTEND_HANDOFF.md) for parallel frontend execution.

## Account and media update (8 December 2026)

The customer portal edits occupation and telephone contacts with a version check, paginates the owner's history and removes saved addresses and favorites. The staff customer directory searches and paginates summary rows and loads personal data on demand. Administrators can edit contacts. Submitted credentials are retained. Staff can preview images and download originals by association in the administration area. The administrator media tool lists aged, unreferenced uploads in S3 and reserves their keys before conditional deletion. The original V2 schema provides the reservation table. [HTTP and UI contracts](FRONTEND_HANDOFF.md) · [Storage and concurrency](others/cloudflare-r2.md)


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
