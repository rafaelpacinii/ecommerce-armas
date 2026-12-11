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
