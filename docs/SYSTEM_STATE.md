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
