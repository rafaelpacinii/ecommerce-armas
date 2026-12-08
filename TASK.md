# Active task — Dark Tactical Design, 14 SVG Wireframes, Media Pipeline & Parallel Frontend (2026-12-05)

## Objective and scope

Execute the approved 5-phase Design-First plan in GitHub Flow (`main` + `feat/*`)
across **Antigravity** and **Codex**:
- Aesthetic: Dark Tactical / Obsidian (`#090c10`), Gunmetal (`#171e2a`), Stage (`#1d2635`), Brushed Brass (`#d4a853`).
- Behavioral & layout references: **Serko.ai** + **Framer** (Home scrollytelling & spotlight Bento), **Nexus Cellular** (technical catalog + `Grid`/`Spec List` toggle), **Linear/Vercel** (Admin Command Center & Split-Pane Armorer desk).

- [x] Phase 1: Deliver 18 calibrated Gemini/ChatGPT prompts, create `tmp-raw-images/`, `scripts/optimize_media.py` (ImageMagick WebP `< 2 MB` budget) and 5 vector brand SVGs (`web/public/images/marcas/*.svg`).
- [x] Phase 2: Generate and XML-validate 14 architectural SVG wireframes (`1440 px`) in `docs/ui-wireframes/00..13-*.svg` before writing application code.
- [ ] Gate 1 (User): Approve SVG wireframes and drop generated raw images into `tmp-raw-images/` for `.webp` conversion.
- [ ] Phase 3 (Antigravity): Implement 6 complementary API endpoints + `V5` seed (`CZ-SHADOW2-9MM`, images, demo CAC customer) + freeze `api.models.ts` / `FRONTEND_HANDOFF.md`.
- [ ] Phase 4A (Antigravity): Implement CSS tokens, core services/guards, `/checkout`, `/pedidos/:id/pagamento` (Stripe + Simulator), `/meus-pedidos/:id` (2-stage dossier) & `/admin/pedidos/:id` (Armorer desk).
- [ ] Phase 4B & 4C (Codex in parallel): Implement Storefront/Customer Portal (`4B`) and Admin 3NF CRUDs (`4C`).
- [ ] Phase 5: End-to-end verification, `sh deploy/scripts/sync-vps.sh all`, and `< 2 MB` release archive.

## Verification evidence (Phase 1 & 2 — 2026-12-05)

- **SVG XML validation:** All 14 wireframes in `docs/ui-wireframes/` and 5 brand SVGs in `web/public/images/marcas/` parsed cleanly with `xml.etree.ElementTree`.
- **Governance & packaging:** `python3 scripts/check_ai_governance.py`, `unittest` (`13/13`), and `python3 scripts/package_release.py` passed (including extracted-archive link check).

## Repository audit (2026-12-06)

- [x] Compare the implemented application, deployment and recovery paths with the documented controls. Reviewed the six REST resources, identity and payment services, storage, the Angular client, SQL, Compose, recovery scripts and CI at `17b58a0`.
- [x] Execute verification and record coverage. Quarkus release package and 7 JUnit tests passed. Flyway V1–V6 and Hibernate validation succeeded on disposable PostgreSQL 16.16. Angular typecheck, 2 Vitest tests and production build passed. Playwright discovered zero E2E tests. Independent Chromium checks found keyboard focus and mobile overflow defects. Python governance and packaging fixtures passed 12 tests, while the VPS bootstrap fixture failed. Docker Desktop integration was unavailable in this WSL distribution.
- [x] Recorded the [project audit](docs/PROJECT_AUDIT_2026-12-06.md) with 3 critical findings, 9 high-priority findings, additional issues, remediation and verification limits. Confirmed all 58 local report references resolve and reran governance.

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
| H9 | Pinned the identity provider, S3 server and S3 client. Removed the master credential fallback and exercised realm-scoped provisioning. Trivy 0.77.0 reported zero critical matches on these three pinned base images for linux/amd64. See the [dependency decisions](docs/adr/0004-academic-enrollment-and-settlement.md) for high matches and their treatment. |

The API release passed 9 JUnit tests. Angular typechecking, 5 Vitest cases and the production build passed. The Python governance and packaging suite passed 14 tests.

## Docker Compose validation (2026-12-08)

- [x] Build and start the current stack with synthetic data in the isolated `armas-audit-local` project on `127.0.0.1:18080`. The six persistent services reached healthy status and `minio-init` exited with code 0. Flyway applied V1–V7 to an empty PostgreSQL 16.15 database. Nginx returned HTTP 200 for its health check, API readiness, OpenAPI and Swagger UI.
- [x] Exercise staff enrollment and coordinated recovery inside Docker Compose. The initial administrator issued a six-digit invitation, the invited administrator activated and authenticated, and reusing the code returned HTTP 401. The backup and restore scripts copied both PostgreSQL databases and both storage volumes into `armas-audit-recovery`. The restored stack returned HTTP 200 for the application and health endpoints. The test retrieved the original upload and S3 fixture bytes and authenticated the invited administrator again.
- Stripe account validation was deferred at the user's request.

## Functional comparison with MouseTrap (2026-12-08)

- [x] Compared active backend resources and services, Angular routes and actions, and migrations in both working trees. The reference repository is `../ecommerce-mouses`, with local changes on `develop` at `9c5b5f9`. Compared user capabilities across domain differences and excluded presentation design.
- [x] Confirmed selected EcommerceArmas contracts in the running OpenAPI on port 18080, including staff invitations, address updates and deletion, customer administration and coupon creation. The comparison did not run a new checkout or payment.
- [x] Identified gaps in catalog administration, customer and address management, cart recovery, administrative order search and media management. The checkout also has a delivery-mode contract mismatch between the two layers. MouseTrap's documented categories, coupons, verified reviews, refunds and payment webhooks remain planned in the inspected source.
