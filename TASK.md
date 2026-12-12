# Guided submissions and staff inbox (2026-12-12)

- [x] Checked guided submission dates, duplicate conflicts, rejected guide resubmission and credential updates on PostgreSQL 16. All four NotificacoesIT scenarios passed, including simulated payment, module filtering, dashboard, read receipts and SSE after commit.
- [x] Fresh Flyway and V17 to V18 SQL upgrade passed on disposable PostgreSQL 16. The upgrade retained the seeded administrator and created an empty inbox.
- [x] Audited the 14 requested forms in docs/form-audit-v18.md. API verification and clean release verify passed with 41 unit tests. Angular typecheck, 122 tests and production build passed.
- [x] Chromium passed all 21 fixture tests after sandbox launch denial, including the popover at 320, 375, 768, 1024 and 1440 pixels.
- [x] Local database backup and sync-vps.sh auto passed. Flyway 18 confirmed. Health, readiness, OpenAPI and Swagger UI returned 200. All five routes appeared in OpenAPI. Anonymous inbox, queue and SSE requests returned 401 through Nginx.

# Homepage brands (2026-12-12)

- [x] Active brands, fallback names, retry and warranty validation. Angular typecheck, 113 unit tests and production build passed.
- [x] Chromium fixture verified creation and uploaded logo display at five widths with reduced motion. Web VPS sync passed. Live Chromium matched all five active brand images against the public API.

# Catalog images (2026-12-12)

- [x] 41 API unit tests passed with Java 17, including upload permissions and local round trips. HTTP routing checked during VPS sync below.
- [x] Angular typecheck, 111 tests and production build passed. Upload, removal, ordering and cover payload covered.
- [x] Chromium fixture drag and removal passed with containment at 320, 375, 768, 1024 and 1440 px. Local VPS sync passed. Ten objects in MinIO and all 37 HTTP hashes verified. Anonymous upload 401, private GET 403, missing logo 404 problem JSON.
- [x] ImagensIT passed using test OIDC, disposable PostgreSQL 16 and SILO on loopback. Verified multipart POST and byte-for-byte GET for both prefixes, persisted logo, new cover, reordered gallery and removal of all images.

# Portable installation and public assets (2026-12-12)

- [x] Clean Git export on isolated Compose ports 18089/25679 passed. Seven services healthy, readiness UP, first admin login HTTP 200. Gallery and logo bindings matched the original database. All 37 HTTP images matched both installations.
- [x] Added first-run guide, SHA-256 verifier and missing ZIP icons. All 17 Python tests and governance passed. Temporary ZIP with a mock configuration template passed all 37 image checks after extraction.

# Customer account sections (2026-12-12)

- [x] Angular typecheck and 110 tests passed, including account aliases, cover fallback, masks, dates, order history and checkout return. Production build passed.
- [x] All 18 Chromium tests passed with fixture data. Six account screens fit at 320, 375, 768, 1024 and 1440 px. Order history template unchanged. Web-only VPS sync and all four HTTP checks passed.

# Serialized stock and feedback (2026-12-12)

- [x] Fresh Flyway and V16 upgrade on disposable PostgreSQL 16 passed. EstoqueIT passed all three scenarios including concurrent checkout, SKIP LOCKED, cancellation, stock edits, invoice swap, fiscal reversal, history and integrity errors.
- [x] Angular typecheck, 107 unit tests and production build passed. All 13 Chromium checks passed after retaining the trigger across async submission, including Enter, Escape and reduced motion at five widths.
- [x] BR-CAT-02, ADR 0014 and HTTP contracts updated. Rendered four SVGs locally using PlantUML. git diff --check passed.
- [x] 40 API unit tests and Maven release clean verify passed. The final EstoqueIT run also covered payment expiry rollback handling and protected manual transitions. Test OIDC identities, RabbitMQ producer excluded, no external payment or fiscal calls.
- [x] PostgreSQL backup and sync-vps.sh auto passed. Flyway migrated V16 to V17. Health, readiness, OpenAPI and Swagger UI returned 200. Both new staff routes are in deployed OpenAPI.

# Staff permissions and storefront (2026-12-11)

- [x] Verify module enforcement, invitation grants and last manager protection. EquipeIT passed on PostgreSQL 16 with simulated OIDC and identity provisioning.
- [x] Verify team switches and route visibility. 102 Angular tests and production build passed.
- [x] Verify responsive illustrations and single-line navigation. Chromium production fixtures passed at 320, 375, 768, 1024 and 1440 px.
- [x] Validate the V15 upgrade on PostgreSQL 16. V16 inserted eight grants for the fixture administrator. Fresh Flyway startup applied all 16 migrations.
- [x] Release packaging passed with 38 unit tests. All 8 governance tests and 7 Chromium checks passed, including saving partial access and reduced motion.
- [x] Backed up PostgreSQL and ran sync-vps.sh auto. Flyway reached V16. Health, readiness, OpenAPI and Swagger UI returned HTTP 200. All five deployed SVGs match the source files.

# Invoice registration (2026-12-11)

- [x] Replace the repeated invoice fixture. Vitest verified unique keys, stable retries and Mod-11.
- [x] Report duplicate keys as conflicts. All 36 API tests passed, including simulated unique constraint failures.
- [x] 99 frontend tests passed including the HTTP 409 form fixture. Production build and sync-vps.sh auto passed with four HTTP 200 checks. No live invoice submission.

# Storefront and navigation (2026-12-11)

- [x] Update catalog cards and review patterned inputs. Chromium fixtures passed at 320, 375, 768, 1024 and 1440 px including heart placement, hover, overflow, reduced motion and login.
- [x] Generate readable browser links and preserve existing bookmarks. Angular route tests passed including payment return queries.
- [x] Start hosted checkout from order confirmation and verify payment parameters. 34 API tests and 97 frontend tests passed using fixtures. No external charge or Dashboard change.
- [x] Run verification and synchronize the local stack. The API and web checks, production build, 8 governance tests and git diff --check passed. Axe found no violations in the fixture product grid at 320 px. sync-vps.sh auto rebuilt both containers and returned HTTP 200 for health, readiness, OpenAPI and Swagger UI. Full live checkout and external Stripe account settings remain unverified.

# Active task — RabbitMQ order event messaging (2026-12-11)

Publish a numeric-order snapshot after checkout commits. Audit payment queueing
and remaining stock through independent consumers while preserving hosted
Stripe settlement, the signed webhook and the atomic stock reservation.

- [x] Add V15, the idempotency mapping and the atomic per-queue claim. Flyway
  and Hibernate validated a fresh PostgreSQL 16 database and a V14 database
  containing a historical fixture order. The prior API also started against
  V15 with its Flyway startup migration disabled for rollback.
- [x] Add the producer, consumer audits and offline unit tests. The existing
  response DTO keeps its string stage field. The mapper gives both new stages
  Portuguese labels for the existing customer timeline.
- [x] Add the Compose broker, routing configuration and idempotent bootstrap.
  Validated Compose with the tracked template, generated 64-character hex
  passwords for fresh and existing fixtures and compared repeated bootstrap
  runs. The management UI returned HTTP 200 through loopback.
- [x] Document deployment, recovery and the publication guarantee in ADR 0011,
  the deployment guide and system inventory. Governance verification passed.
- [x] Verify fanout, failed transactions, redelivery and outage behavior with a
  disposable RabbitMQ and PostgreSQL 16 stack. A failed database commit did
  not publish. A successful checkout reserved one unit and wrote two timeline
  entries. Checkout retry and broker redelivery added no duplicate entries.
  Malformed JSON reached both DLQs, and a broker outage logged an unconfirmed
  publication while the API continued accepting orders. Orders also committed
  with the connector disabled.
- [x] Pass `python3 scripts/ai_checks.py verify --scope api` and Java 17 release
  verification (34 JUnit tests), `python3 scripts/ai_checks.py verify --scope
  governance` (8 Python tests), and `docker compose config -q` with the tracked
  mock template. The disposable VPS sync returned HTTP 200 for health, API
  readiness, OpenAPI and Swagger UI. The existing deployment configuration was
  excluded from the checks.

## Design work started on 2026-12-05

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

## Operational follow-up

- [ ] Activate real SMTP relay credentials and email-login JWT provider in the existing local realm when ready.

## Verification

See the [verification history](docs/verification-history.md) for completed work,
historical checks and the modeling audit.

## PR #3 governance correction

- [x] Archived completed work and kept open tasks in this file.
- [x] Passed the governance check and all 14 Python tests. Built the submission
  archive under 2 MB and verified its documentation links after extraction.

## Automatic public image cleanup

- [x] Replaced the administrative media screen and its manual endpoints with a scheduled local and S3 sweep.
- [x] Passed 25 JUnit tests, 80 Vitest tests, the web typecheck and the production build. Storage-provider failure and retry were verified with fixtures.
- [x] Rebuilt the local API and frontend. The first scheduled sweep removed a synthetic aged local upload. OpenAPI dropped the manual endpoints and retained linked original downloads. Health, readiness, OpenAPI and Swagger UI returned HTTP 200.

## How it works guide redesign

- [x] Replaced the guide with a chapter index, scroll progress and responsive reading layout.
- [x] Preserved account and order states, contextual model links and error recovery. The web typecheck and 82 Vitest tests passed.
- [x] Verified deep links, Back and Forward, keyboard focus, reduced motion, and layout in Chromium fixtures at 320, 375, 768, 1024 and 1440 px. Scoped Axe passed at 320 and 1440 px. Mobile chapter links passed in Firefox. The local WebKit executable lacks a shared library.
- [x] Passed the production build and synchronized the local web container. The guide serves the new bundle. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Personal data contact heading

- [x] Matched the contact editor heading to the customer section headings and named its form. Verified computed typography in Chromium with fixtures at 320, 375, 768, 1024 and 1440 px. Scoped Axe passed at 320 and 1440 px.
- [x] Passed the web typecheck, all 82 Vitest tests and the production build.
- [x] Synchronized the local web container. Health, API readiness, OpenAPI and Swagger UI returned HTTP 200.

## Pre-PR verification

- [x] Updated the guide's chapter navigation test to match the published guide.
- [x] Updated the transitive `css-what` dependency to 8.1.0. A clean `npm ci`,
  `npm audit --audit-level=moderate`, TypeScript check, all 82 Vitest tests,
  and the Angular production build passed.
- [x] Passed the Java 17 release build and all 25 JUnit tests. The build
  excluded the local application configuration.
- [x] Passed governance validation, all 14 Python tests, and disposable
  Compose bootstrap and configuration validation.
- [x] Reproduced the Compose recovery job with disposable projects. Restored
  both PostgreSQL databases and both storage volumes, verified the two fixture
  files, and authenticated the restored administrator.
- [x] Synchronized the local stack. Health, readiness, OpenAPI, and Swagger UI
  returned HTTP 200.

## Local VPS rebuild with hosted test checkout

- [x] Fixed webhook handler placement and the order dossier template scope.
  Updated the Stripe fixture to assert hosted session creation and pending status.
- [x] Passed the Java 17 release verification with 25 JUnit tests, the web
  typecheck with 82 Vitest tests, and the Angular production build.
- [x] Validated V14 against fresh and upgraded disposable PostgreSQL 16 schemas.
  The checkout URL column is nullable, so existing payment records need no backfill.
- [x] Rebuilt and recreated the local API and web containers. Flyway applied
  V14, and health, readiness, OpenAPI, and Swagger UI returned HTTP 200.
