# Verification history

## Repository audit (2026-12-06)

- [x] Compare the implemented application, deployment and recovery paths with the documented controls. Reviewed the six REST resources, identity and payment services, storage, the Angular client, SQL, Compose, recovery scripts and CI at `17b58a0`.
- [x] Execute verification and record coverage. Quarkus release package and 7 JUnit tests passed. Flyway V1–V6 and Hibernate validation succeeded on disposable PostgreSQL 16.16. Angular typecheck, 2 Vitest tests and production build passed. Playwright discovered zero E2E tests. Independent Chromium checks found keyboard focus and mobile overflow defects. Python governance and packaging fixtures passed 12 tests, while the VPS bootstrap fixture failed. Docker Desktop integration was unavailable in this WSL distribution.
- [x] Recorded the [project audit](PROJECT_AUDIT_2026-12-06.md) with 3 critical findings, 9 high-priority findings, additional issues, remediation and verification limits. Confirmed all 58 local report references resolve and reran governance.

## Critical and high audit remediation (2026-12-07)

- [x] Replace seeded credentials, implement administrator invitations and pin local accounts to their OIDC subjects.
- [x] Restrict payments to Stripe sandbox, guard terminal states and preserve custody history.
- [x] Bind private uploads to their owners, validate academic evidence and minimize public review data.
- [x] Repair backup publication, document coordinated recovery and harden the identity provider.
- [x] Run scoped tests and record integration coverage.

| Audit findings | Delivered controls and evidence |
| --- | --- |
| C1, H1 | Removed shared realm credentials and email-based identity rebinding. An isolated Keycloak 26.8.2 and PostgreSQL 16.16 run exercised first login, invitation issuance, five failed attempts, reissue, activation, single use and login by the invited administrator. |
| C2, H4, H5 | Only a Stripe test key can initiate the demonstration. A signed sandbox event must match the order and amount. Duplicate events and out-of-order failures left settlement unchanged. A late event for a closed record and a mismatched amount went to reconciliation. An unmatched intent remained retryable. The SDK was tested against a loopback provider for pending and confirmed refunds. A refund of a historical demo record preserved its stock quantity and handover timestamp. Invoiced and delivered allocations are retained. |
| C3, H2, H3, H6 | PDF, JPEG and PNG uploads are parsed. The academic review records declared dates and reviewer decisions. Certificates and the selected guide must be current and backed by files bound to the order. The owner retrieved their restored private file and a different customer was denied. An anonymous HTTP request confirmed that the public review omitted purchaser and order identity. |
| H7, H8 | A failed dump produced no published archive. Both PostgreSQL databases were dumped, restored to fresh databases and used for new staff and customer logins. The upload archive preserved the private file. A separate cold restore returned the original bytes from the pinned SILO server through S3. The Compose recovery job exercises the deployment scripts on a disposable runner. |
| H9 | Pinned the identity provider, S3 server and S3 client. Removed the master credential fallback and exercised realm-scoped provisioning. Trivy 0.77.0 reported zero critical matches on these three pinned base images for linux/amd64. See the [dependency decisions](adr/0004-academic-enrollment-and-settlement.md) for high matches and their treatment. |

The API release passed 9 JUnit tests. Angular typechecking, 5 Vitest cases and the production build passed. The Python governance and packaging suite passed 14 tests.

## Docker Compose validation (2026-12-08)

- [x] Build and start the current stack with synthetic data in the isolated `armas-audit-local` project on `127.0.0.1:18080`. The six persistent services reached healthy status and `minio-init` exited with code 0. Flyway applied V1–V7 to an empty PostgreSQL 16.15 database. Nginx returned HTTP 200 for its health check, API readiness, OpenAPI and Swagger UI.
- [x] Exercise staff enrollment and coordinated recovery inside Docker Compose. The initial administrator issued a six-digit invitation, the invited administrator activated and authenticated, and reusing the code returned HTTP 401. The backup and restore scripts copied both PostgreSQL databases and both storage volumes into `armas-audit-recovery`. The restored stack returned HTTP 200 for the application and health endpoints. The test retrieved the original upload and S3 fixture bytes and authenticated the invited administrator again.
- Stripe account validation was deferred at the user's request.

## Functional comparison with MouseTrap (2026-12-08)

- [x] Compared active backend resources and services, Angular routes and actions, and migrations in both working trees. The reference repository is `../ecommerce-mouses`, with local changes on `develop` at `9c5b5f9`. Compared user capabilities across domain differences and excluded presentation design.
- [x] Confirmed selected EcommerceArmas contracts in the running OpenAPI on port 18080, including staff invitations, address updates and deletion, customer administration and coupon creation. The comparison did not run a new checkout or payment.
- [x] Identified gaps in catalog administration, customer and address management, cart recovery, administrative order search and media management. The checkout also has a delivery-mode contract mismatch between the two layers. MouseTrap's documented categories, coupons, verified reviews, refunds and payment webhooks remain planned in the inspected source.

## Academic order simulator

- [x] Add isolated synthetic catalog, stock, order states, document versions and audit history. V9 upgraded the disposable database from V8. The SQL chain V1–V9 also ran in a fresh disposable PostgreSQL database.
- [x] Add customer checkout and history, and a team review and fulfillment panel. Angular typechecking and 16 Vitest tests passed, including the mixed-cart modality regression.
- [x] Verify payment consistency, correction loops, permissions and both completion modes. HTTP checks covered mixed-cart eligibility, strict ownership, concurrent duplicate confirmations, stale review versions, preserved reservation and receipt, pickup, delivery and late refunds. Chromium completed the revised PDF demonstration at 390 px for the customer and 1440 px for staff. Passed 18 JUnit, 16 Vitest and 8 governance tests. Local VPS synchronized and V9 applied.

## Integrated storefront experience

- [x] Verify the integrated test storefront. Chromium covered the customer and staff flow at 390 and 1440 px. A loopback Stripe fixture verified hosted Checkout, signed settlement, rejected mismatches and idempotency. Passed 20 JUnit, 16 Vitest and 8 governance tests. V10 applied and local readiness passed.

## Main catalog and order navigation

- [x] Put orderable demonstration products in the main catalog and expose account eligibility before selection. The authenticated API accepted a complete test profile and rejected reviewed items for an incomplete profile. Vitest confirmed the catalog disables selection for that profile.
- [x] Integrate cart, checkout and order history into the existing routes. Chromium completed the catalog-to-pickup journey in 390 px customer and 1440 px staff sessions and verified order ownership. Passed 21 JUnit, 18 Vitest and 8 governance tests. Updated and checked the local API, web and main routes.

## Catalog scope and guided walkthrough

- [x] Remove accessories from the active catalog and checkout. Verify previous orders and stale cart selections.
- [x] Add account-readiness guidance to product pages and a public guide. Chromium covered the three account states. Passed 21 API and 19 web tests. Updated the local application.

## Retire the remaining demonstration item

- [x] V11 unpublishes the seeded catalog and preserves order history. Verified fresh and upgrade migrations, retired item rejection, stale cart removal, and the guide. Passed 21 API and 20 web tests and synchronized the VPS.

## Public header

- [x] Built and tested the responsive header, search and menus.
- [x] Verified five Chromium widths, Axe checks at 1440 and 375 px, keyboard navigation and account fixtures. Local web synchronized and health, readiness, OpenAPI and Swagger UI returned HTTP 200.

## Interface language and header follow-up

- [x] Simplified the header and revised visible copy. API, web and Chromium checks passed.

## Registration feedback

- [x] Added field feedback and focus. Passed 23 web tests and responsive Chromium checks.

## Account status guide

- [x] Added account-specific steps. Passed 24 web tests and Chromium checks at 375 and 1440 px. Local web synced.

## MouseTrap repository structure audit

- [x] Compare the reference checkout with the current API, Angular, infrastructure, documentation and agent entrypoints. The main divergence is Angular source organization. Record repository-specific boundaries in the audit.
- [x] Align Angular folders, templates, styles, models and routes. A baseline comparison matched 91 extracted resources, 240 TypeScript declarations and 82 route entries, including guards, matcher behavior and lazy components.
- [x] Record conventions in the repository policy, architecture rule, architect entrypoint and module skills. Governance and the full 14-test Python suite passed.
- [x] Verify before and after. Both Angular builds, typechecks and all 24 Vitest tests passed. Chromium compared five public pages pixel-for-pixel at 375 and 1440 px with API fixtures and confirmed the anonymous account redirect. CLI dry runs confirmed the component and service paths.
- [x] Synchronize the local VPS with `sh deploy/scripts/sync-vps.sh web`. The web container was healthy and health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Catalog and order presentation

- [x] Place five Angular components under their owning storefront and order areas. The existing route definitions and component styles match the baseline.
- [x] Update automatic event labels and preserve test payment and document notices. Customer and staff route tests verified the displayed history and receipt notice.
- [x] Pass the Angular production build, typecheck, 26 Vitest tests and governance checks.
- [x] Synchronize the local web container with `sh deploy/scripts/sync-vps.sh web`. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Catalog order module naming

- [x] Move catalog-order DTOs, resources, services, repository and tests into their existing layers. Migrations match the baseline. The release package and 21 JUnit tests passed.
- [x] Move Angular contracts and clients to their owning domains and use the canonical purchase API. Isolate legacy browser redirects. Typechecking, 28 Vitest tests, the production build and governance checks passed.
- [x] Synchronize API and web on the local VPS. Health, readiness, OpenAPI and Swagger UI returned HTTP 200. Each REST prefix exposed 12 matching operations, returned matching public responses, enforced anonymous denial and rejected unsigned webhooks with HTTP 400.

## Guide visual update (2026-12-09)

- [x] Restyle the account guide as a connected workflow with a progress summary. Clarify the purpose of existing test-order records on the page. The Dribbble listing identified the reference, but the shot image was unavailable.
- [x] Verify the responsive layout and guide behavior. TypeScript, 28 Vitest tests and the production build passed. Chromium verified progress, guest and staff states, existing order status and containment at 1440, 1024, 768, 375 and 320 px. Axe found no violations in the scoped guide panels at 1440 and 375 px.
- [x] Synchronize the local web container. The guide served the updated production assets, and health, readiness, OpenAPI and Swagger UI returned HTTP 200.

## Verification evidence (Phase 1 & 2 — 2026-12-05)

- **SVG XML validation:** All 14 wireframes in `docs/ui-wireframes/` and 5 brand SVGs in `web/public/images/marcas/` parsed cleanly with `xml.etree.ElementTree`.
- **Governance & packaging:** `python3 scripts/check_ai_governance.py`, `unittest` (`13/13`), and `python3 scripts/package_release.py` passed (including extracted-archive link check).

## Account privacy, admin UX & email authentication (2026-12-08)

Branch `feat/account-media-parity` from `main`.
- [x] Fixed password-change validation (`KeycloakIdentityService.alterarSenhaUsuario`), portal contacts/addresses/favorites/orders, catalog slug URL filters + reviews, and route-based admin CRUDs with optimistic `versao` checks, URL pagination/filters, sidebar grouping, and S3 orphan media cleanup.
- [x] Configured `kc-admin-api` scope in the local Keycloak realm, environment-based SMTP (with Gmail STARTTLS password auth verified), verified email login/recovery (`V8`), and `/admin/perfil`.
- [x] Reconciled documentation, rendered all ten PlantUML SVGs, and packaged the `< 2 MB` submission archive.

## Account progress and demonstration rollback (2026-12-09)

- [x] Added `/como-funciona` enrollment checklist (`OrientacaoContaComponent`), later rolled back temporary V12 demonstration seed via V13.

## End-to-end firearm purchase and realistic storefront (2026-12-09)

- [x] Backend payment settlement & API copy: `StripePagamentoGateway` confirms synchronous `succeeded` `PaymentIntent` records (`brl` and matching `amount_received`) and `PedidoComplianceService.iniciarPagamento` advances settled orders to `PAGO_AGUARDANDO_DOCUMENTOS` (falling back to `SimuladorPagamentoGateway` when Stripe is unconfigured and simulation is enabled). Cleaned customer-facing API messages.
- [x] Storefront, cart & checkout logistics: Unblocked `/carrinho` and `/checkout` for the firearm catalog (`CartService` / `CheckoutPageComponent`), restored prices/stock/Add-to-Cart/Buy-Now across home, catalog and detail views, aligned `MODALIDADE_ENTREGA_PCE` IDs (`1`, `2` TECA + aerial carrier, `3` PCE carrier) with backend `ModalidadeEntregaPce`, and added DSA cofre & credential guidance.
- [x] Dossier, portal, armorer desk & `/como-funciona`: Upgraded `PedidoDossiePageComponent` (Stage 1 & 2 checklists, integrated Stage 2 GT file upload + `GUIA_TRAFEGO_TRANSITO` submission, Stage 5/6/7 delivery/pickup notices), linked portal orders to payment/dossier, prefilled Armorer desk serials/guiaId + readiness badges, and rebuilt `/como-funciona` with DSA/credential readiness, the 7-stage purchase roadmap, and live order tracking without non-realistic UI disclaimers.
- [x] Verification: API 21/21 JUnit, Web `tsc` + 18/18 Vitest files (32/32 tests) + `ng build`, Governance 8/8 `unittest` passed.
- [x] Synchronize local VPS (`sh deploy/scripts/sync-vps.sh auto`) and verify live endpoints (`HTTP 200` on `/healthz`, `/api/q/health/ready`, `/api/q/openapi`, `/api/q/swagger-ui/`, `/como-funciona`, `/catalogo`, and 8 active firearms in `/api/catalogo/armas`).

## Customer account layout and routes (2026-12-09)

- [x] Adapt the five account sections to the HTML layout references using the existing storefront theme and account data.
- [x] Add private section URLs with compatibility for legacy links and return destinations. The web typecheck and 46 Vitest tests passed.
- [x] Verify the production build and all five account sections in Chromium with fixture responses at 1440, 1024, 768, 375 and 320 px. Back, Forward, reload and ten account-scoped Axe scans passed.
- [x] Synchronized the local web container with `sh deploy/scripts/sync-vps.sh web`. Verified HTTP 200 for all five account URLs, `/healthz`, API readiness, OpenAPI and Swagger UI. Confirmed that the VPS serves the new Angular bundle.

## Storefront header and account navigation refinements (2026-12-10)

- [x] Fixed storefront menu contrast and restored the white account background. Chromium confirmed white panels with dark menu text at 1440 and 320 px.
- [x] Moved customer order details and password changes into the account URLs. Verified both order ID types, legacy redirect query parameters and mandatory password rotation in Vitest.
- [x] Web typecheck, production build and all 51 Vitest tests passed. Chromium with fixtures verified the five account sections at 1440, 1024, 768, 375 and 320 px. Ten account-scoped Axe scans and four menu contrast scans passed.
- [x] Synchronized the local web container. Confirmed HTTP 200 for personal data, numeric order details, UUID order details, storefront health, API readiness, OpenAPI and Swagger UI. The VPS serves the new Angular bundle.

## Stable browser route references (2026-12-10)

- [x] Replaced sequential browser link segments across storefront, customer account and administration. Legacy URLs remain usable.
- [x] Used registered category slugs, business order codes, existing UUIDs and stable references. Web typecheck, production build and 62 Vitest tests passed. Verified order redirects and direct visits to address, category and brand editors in Chromium with fixtures.
- [x] Compiled the API with JDK 17 and ran all 23 tests through Surefire, including the owner-scoped code lookup. The suite required local sockets for service fixtures.
- [x] Synchronized API and web via `sh deploy/scripts/sync-vps.sh auto`. Health, readiness, OpenAPI, Swagger UI and the new frontend paths returned HTTP 200. Both order-code API paths are in OpenAPI and returned HTTP 401 without a session.

## Compact password change form (2026-12-10)

- [x] Grouped the current password and the two new-password fields into separate rows. Verified side-by-side fields at 1440, 1024 and 768 px and stacked fields at 375 and 320 px for both customer and admin in Chromium with fixtures.
- [x] Passed the web typecheck, 62 Vitest tests, the production build and four password-form Axe scans.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.
- [x] Aligned all three inputs to one grid. Chromium confirmed equal widths in both forms across five viewports, and the web build and all 62 Vitest tests passed again.
- [x] Published the equal-width form to the local web container and verified HTTP 200 for health, API readiness, OpenAPI and Swagger UI.

## Password visibility and account confirmation (2026-12-10)

- [x] Used the same accessible visibility control for every password input. Chromium exercised six flows from 320 to 1440 px with fixture accounts. Keyboard and pointer toggles were independent, and scoped Axe scans passed.
- [x] Required matching password confirmation for customer registration and invitation activation. Verified that confirmation stays out of API payloads.
- [x] Passed the web typecheck, 66 Vitest tests and the production build. Rechecked equal input widths for both password change screens.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Home page prototype adaptation (2026-12-10)

- [x] Adapted the home content to the supplied HTML layout using the existing theme, imagery and storefront shell.
- [x] Kept featured items connected to the existing API. Verified filtering, retry, section anchors and legal stage selection with fixtures. Chromium and scoped Axe checks passed across the tested layouts from 320 to 1440 px.
- [x] Added scroll-driven perspectives and legal stages, manual selection and a reduced-motion version. Verified forward and backward scroll at 1440 and 375 px, plus pause and reduced motion.
- [x] Passed the web typecheck, 69 Vitest tests and the production build.
- [x] Synchronized the local stack from a stopped state. Verified the new home bundle and HTTP 200 for the featured catalogue, cover image, health, readiness, OpenAPI and Swagger UI.

## Compact product detail layout (2026-12-10)

- [x] Reorganized the storefront item detail with a compact information column, an adjacent gallery and the favorite button on the main image. Moved technical specifications directly below the gallery.
- [x] Verified a 16 px gap between the gallery and specifications at 1440, 1024, 768, 375 and 320 px in Chromium with fixtures. Photo selection, favorites, unavailable image and stock states, retry and scoped Axe checks passed.
- [x] Passed the web typecheck, 72 Vitest tests and the production build.
- [x] Synchronized the local web container. Verified the deployed detail bundle and HTTP 200 for health, readiness, OpenAPI and Swagger UI.

## Storefront cart eligibility and model status (2026-12-10)

- [x] Applied existing account and model checks before adding to the storefront cart and increasing a saved item quantity.
- [x] Showed the account guide only for pending customers and linked restricted classification to a model-specific compliance status.
- [x] Passed 74 frontend tests, the production build and 24 backend tests. Chromium fixtures verified pending, eligible and guest views at 320, 375 and 1440 px, catalogue gating and scoped Axe scans.
- [x] Synchronized the API and frontend. Confirmed the published bundle, health and OpenAPI, and HTTP 401 from the eligibility endpoint without a session.

## Storefront breadcrumb navigation (2026-12-10)

- [x] Standardized hierarchical breadcrumbs and removed redundant trails from catalogue, cart, generic guide and account landing views.
- [x] Preserved the catalogue query in detail, review and model status navigation. Chromium fixtures verified all three links from the catalogue, refresh, direct access, the restored search and pagination at 320–1440 px, and scoped Axe scans at 320 and 1440 px.
- [x] Passed the web type check, 74 Vitest tests and the production build.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Featured catalogue controls (2026-12-10)

- [x] Removed the homepage search, category controls and toolbar count. Preserved the featured results, catalogue link, retry and scroll motion.
- [x] Passed the web type check, 75 Vitest tests and production build. Chromium fixtures verified layout and motion from 320 to 1440 px, including scoped Axe scans at 320 and 1440 px.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Manufacturer strip layout (2026-12-10)

- [x] Aligned the strip with the shared page container and removed its background, visible heading and pause button.
- [x] Passed the web type check, all 75 Vitest tests and the production build. Chromium fixtures verified clipping and layout at six widths from 320 to 1920 px, hover and reduced motion. Scoped Axe checks passed at 320 and 1440 px.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Manufacturer logo sizing (2026-12-10)

- [x] Doubled the logos from 132 × 48 px to 264 × 96 px and removed the hover pause.
- [x] Passed the web type check, all 75 Vitest tests and the production build. Chromium fixtures confirmed rendered dimensions at six widths from 320 to 1920 px, continued motion on hover, reduced motion and scoped Axe scans at 320 and 1440 px.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

- [x] Removed the manufacturer strip's top and bottom borders. The web type check, 75 Vitest tests and production build passed. Local health, readiness, OpenAPI and Swagger UI returned HTTP 200 after synchronization.

## Home legal stages (2026-12-10)

- [x] Revised the five descriptions using the compliance rules and test-order diagrams. Added staggered text transitions, an animated progress indicator and a stable panel height.
- [x] Passed the web type check, 75 Vitest tests and the production build. Chromium fixtures verified the layout at six widths, manual selection, scrolling in both directions and reduced motion. Adjusted transition contrast and passed scoped Axe scans at 320 and 1440 px.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Home perspectives transitions (2026-12-10)

- [x] Kept the previous image behind the incoming image after decoding. Added a gradual image reveal, subtle zoom and a transition for the selected description.
- [x] Passed 75 Vitest tests, the web type check and production build. Chromium fixtures verified a delayed image, rapid keyboard switches, stable layout at six widths, reduced motion and scoped Axe scans at 320 and 1440 px.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Home scroll stage duration (2026-12-10)

- [x] Gave every topic in both home stories half a viewport of scroll distance and centered manual selections within their stages.
- [x] Passed the web type check, 75 Vitest tests and production build. Chromium fixtures verified each stage boundary at 1440 × 960 and 375 × 840, plus keyboard selection, reverse scrolling and reduced motion. Preserved text contrast during perspective transitions and passed scoped Axe checks.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Keycloak session duration (2026-12-10)

- [x] Increased access token lifetime to 3 hours, SSO idle timeout to 24 hours and SSO maximum lifetime to 72 hours. Validated the realm template JSON and confirmed all three values through the running Keycloak Admin API.

## Mobile layout and administrative navigation (2026-12-10)

- [x] Added a modal administrative drawer up to 960 px. Chromium and WebKit fixtures verified touch navigation, Escape, backdrop dismissal, focus restoration, contained table scrolling and the desktop sidebar.
- [x] Audited 65 route variants at 320 px in Chromium and WebKit with intercepted API fixtures. Fixed guide overflow, icon font loading shifts and narrow checkout grids, and increased touch input font size. Both public menus fit at five widths from 320 to 1440 px.
- [x] Passed the web type check, 76 Vitest tests, the production build and a scoped Axe scan of the mobile drawer.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Modeling traceability audit (2026-12-10)

- [x] Mapped all 10 PlantUML sources and SVGs to the working tree and V1–V13 schema. [Audit and evidence](MODELING_AUDIT_2026-12-10.md)
- [x] Validated migrations on disposable PostgreSQL 18.6, 76 Vitest tests and the Angular build. Live Docker stack was inaccessible. Governance reports the existing TASK.md context-budget overrun.

## Administrative password form (2026-12-10)

- [x] Placed password change before email in the administrative profile and removed the header shortcut and standalone route.
- [x] Verified the provisional-password gate, both password submission outcomes, the web typecheck, 81 Vitest tests and the Angular production build.
- [x] Rebuilt the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Responsive administrative password form (2026-12-10)

- [x] Made the password card full width and allowed fields to wrap and fill each row. Chromium fixtures confirmed fit without horizontal overflow at 320, 375, 768, 1024, 1440 and 1920 px. Scoped Axe scans passed at 320 and 1440 px.
- [x] Passed the web typecheck, 81 Vitest tests and the production build.
- [x] Rebuilt the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## API maintainability — order reads

- [x] Extract numeric-order reads from `PedidoComplianceService` and keep
  query construction in `PedidoRepository`, preserving endpoint contracts.
- [x] Passed 28 JUnit tests via `python3 scripts/ai_checks.py verify --scope api`
  and packaged the API with Java 17 and `./mvnw -B -Prelease clean package -DskipTests`.
  Focused tests covered authenticated order lookup, pagination validation, and
  dashboard totals. Compared REST annotations and response construction with the baseline.
- [x] Synchronized the local API with `sh deploy/scripts/sync-vps.sh auto`. Health,
  readiness, OpenAPI, and Swagger UI returned HTTP 200. The full OpenAPI document
  matched the baseline across 125 paths, and four protected reads returned HTTP 401
  without credentials.
