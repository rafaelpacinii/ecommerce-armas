# Active task — Dark Tactical Design, 14 SVG Wireframes, Media Pipeline & Parallel Frontend (2026-12-05)

## Objective and scope

Execute the approved 5-phase Design-First plan in GitHub Flow (`main` + `feat/*`)
across **Antigravity** and **Codex**:
- Aesthetic: Dark Tactical / Obsidian (`#090c10`), Gunmetal (`#171e2a`), Stage (`#1d2635`), Brushed Brass (`#d4a853`).
- Behavioral & layout references: **Serko.ai** + **Framer** (Home scrollytelling & spotlight Bento), **Nexus Cellular** (technical catalog + `Grid`/`Spec List` toggle), **Linear/Vercel** (Admin Command Center & Split-Pane Armorer desk).

- [x] Phase 1: Deliver 18 calibrated Gemini/ChatGPT prompts, create `tmp-raw-images/`, `scripts/optimize_media.py` (ImageMagick WebP `< 2 MB` budget) and 5 vector brand SVGs (`web/public/images/marcas/*.svg`).
- [x] Phase 2: Generate and XML-validate 14 architectural SVG wireframes (`1440 px`) in `docs/ui-wireframes/00..13-*.svg` before writing application code.
- [ ] Gate 1 (User): Approve SVG wireframes and drop generated raw images into `tmp-raw-images/` for `.webp` conversion.
- [ ] Phase 3 (Antigravity): Implement 6 complementary API endpoints + `V5` seed (`CZ-SHADOW2-9MM`, images, demo CAC customer) + freeze the domain models and `FRONTEND_HANDOFF.md`.
- [ ] Phase 4A (Antigravity): Implement CSS tokens, core services/guards, `/checkout`, `/pedidos/:id/pagamento` (Stripe + Simulator), `/meus-pedidos/:id` (2-stage dossier) & `/admin/pedidos/:id` (Armorer desk).
- [ ] Phase 4B & 4C (Codex in parallel): Implement Storefront/Customer Portal (`4B`) and Admin 3NF CRUDs (`4C`).
- [ ] Phase 5: End-to-end verification, `sh deploy/scripts/sync-vps.sh all`, and `< 2 MB` release archive.

## Verification evidence (Phase 1 & 2 — 2026-12-05)

- **SVG XML validation:** All 14 wireframes in `docs/ui-wireframes/` and 5 brand SVGs in `web/public/images/marcas/` parsed cleanly with `xml.etree.ElementTree`.
- **Governance & packaging:** `python3 scripts/check_ai_governance.py`, `unittest` (`13/13`), and `python3 scripts/package_release.py` passed (including extracted-archive link check).

## Previous verification

See the [verification history](docs/verification-history.md) for the audit, remediation, Compose recovery and MouseTrap comparison.

## Account privacy, admin UX & email authentication (2026-12-08)

Branch `feat/account-media-parity` from `main` (details in [verification history](docs/verification-history.md)):
- [x] Fixed password-change validation (`KeycloakIdentityService.alterarSenhaUsuario`), portal contacts/addresses/favorites/orders, catalog slug URL filters + reviews, and route-based admin CRUDs with optimistic `versao` checks, URL pagination/filters, sidebar grouping, and S3 orphan media cleanup.
- [x] Configured `kc-admin-api` scope in the local Keycloak realm, environment-based SMTP (with Gmail STARTTLS password auth verified), verified email login/recovery (`V8`), and `/admin/perfil`.
- [ ] Activate real SMTP relay credentials and email-login JWT provider in the existing local realm when ready.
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

- [x] Mapped all 10 PlantUML sources and SVGs to the working tree and V1–V13 schema. [Audit and evidence](docs/MODELING_AUDIT_2026-12-10.md)
- [x] Validated migrations on disposable PostgreSQL 18.6, 76 Vitest tests and the Angular build. Live Docker stack was inaccessible. Governance reports the existing TASK.md context-budget overrun.

## Administrative password form (2026-12-10)

- [x] Placed password change before email in the administrative profile and removed the header shortcut and standalone route.
- [x] Verified the provisional-password gate, both password submission outcomes, the web typecheck, 81 Vitest tests and the Angular production build.
- [x] Rebuilt the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Responsive administrative password form (2026-12-10)

- [x] Made the password card full width and allowed fields to wrap and fill each row. Chromium fixtures confirmed fit without horizontal overflow at 320, 375, 768, 1024, 1440 and 1920 px. Scoped Axe scans passed at 320 and 1440 px.
- [x] Passed the web typecheck, 81 Vitest tests and the production build.
- [x] Rebuilt the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.
