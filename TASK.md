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

## Previous verification

See the [verification history](docs/verification-history.md) for the audit, remediation, Compose recovery and MouseTrap comparison.

## Account privacy, MouseTrap parity & admin UX (2026-12-08)

Branch `feat/account-media-parity` from `main`.
- [x] Fixed password-change 401→400 validation (`KeycloakIdentityService.alterarSenhaUsuario`) preventing interceptor retry/logout/lockout; reconciled local admin subject.
- [x] Portal: versioned contact editing, address edit/set-primary/delete (preserving order snapshots & last address), submitted credential retention, server-paginated order history and favorites.
- [x] Storefront: price range + `emEstoque` filters, 4 sorts, inverted-range validation, readable slug URL query params (`marca`, `categoria`, `calibre`, `especie`, `classificacao`, `funcionamento`), reactive favorites on catalog + detail, and paginated reviews. The follow-up below moves original downloads to administration.
- [x] Admin: dedicated `/admin/equipe` invitations page, unified header (`AdminPageHeaderComponent`) & always-visible pagination with page-size selector (`AdminPaginationComponent`), dedicated `/novo` and `/:id` CRUD pages for armas/exemplares/logistica/cupons with optimistic `versao` checks, server pagination across all admin tables, and S3 orphan media cleanup with durable reservations.
- [x] Verified: API 13/13 JUnit, Web `tsc` + 9/9 Vitest + `ng build`, Governance 8/8 `unittest`, isolated Compose 7/7 smoke checks, and local VPS `api`/`web` rebuild (`HTTP 200` on `/healthz`, `/api/q/health/ready`, `/api/q/openapi`, `/api/q/swagger-ui/`). Playwright E2E not executed in this pass.

## Application-wide UX follow-up (2026-12-08)

- [x] Audit and finish route-based staff and customer editors, the shared administrative layout and image actions. Playwright opened staff and customer create/edit routes, submitted an address and edited it, and verified customer form containment at 1440, 1024, 768, 375 and 320 px. HTTP checks confirmed staff-only image attachments and matching product/image IDs.
- [x] Verify list navigation, page limits, readable filter links and recovery from an out-of-range page. Disposable HTTP checks covered all seven administrative paged endpoints, the catalog and the review summary. Playwright changed page size and advanced pages on the administrative and catalog lists.
- [x] Verify standardized inputs and the staff account flow. Browser checks covered the CPF mask, staff account redirect and administrative password route. The API passed 14 JUnit tests. A disposable Keycloak 26.8.2 realm confirmed invitation issuance, activation, login and denial of code reuse after assignment of the built-in `kc-admin-api` scope.
- [x] Run scoped checks and synchronize the local VPS. API 14/14 JUnit, Web typecheck, 9/9 Vitest, production build, and Governance 8/8 passed. The API and web containers were rebuilt in place with HTTP 200 from health, readiness, OpenAPI and Swagger UI. The sync helper skips first-install setup on the existing stack.
- [x] Assign the built-in `kc-admin-api` optional scope to the existing local Keycloak backend client with explicit user authorization. Before the change, the token endpoint returned `invalid_scope`. After the change, token issuance and Admin REST `users/count` returned HTTP 200, and the token retained the existing `manage-users` role. The isolated realm previously exercised full invitation activation.

## Shareable administrative lists and compact actions (2026-12-08)

- [x] Use all available administrative width with responsive padding and a single accessible edit icon in record tables. Chromium measured 1,660 px in the main column at a 1,920 px viewport with 28 px padding. The customer list was contained at 1440, 1024, 768, 375 and 320 px.
- [x] Persist pagination and shareable filters in the URL. Vitest and Chromium verified page size, state restoration on reload and browser history, readable model and status filters, media cursor links, slug-based edit links and numeric bookmarks.
- [x] Validate activation and inactivation with disposable PostgreSQL and Keycloak. HTTP checks covered stale version 409, missing record 404, anonymous 401 and customer 403. Chromium changed the switch in both directions and verified the vault label and edit-only row actions.
- [x] Run scoped checks and synchronize the local VPS. API passed 14 JUnit tests. Web passed typecheck, 12 Vitest tests and the production build. Governance passed 8 tests. The local VPS API and web returned HTTP 200 on health, readiness, OpenAPI and Swagger UI.


## Administrative sidebar organization (2026-12-08)

- [x] Group the sidebar into operations, catalog and inventory, logistics, commercial, and settings. Move team and orphan media under settings and password changes into the account header. The role and active-section regression tests passed.
- [x] Verify role visibility, navigation and mobile layout, then synchronize the local web container. Web typechecking, 14 Vitest tests and the production build passed. Chromium exercised the published UI with simulated administrator and compliance sessions at 1440, 1024, 768, 375 and 320 px. The VPS returned HTTP 200 for health, readiness, OpenAPI and Swagger UI.

## SMTP and account profiles (2026-12-08)

- [x] Wire environment-based SMTP and validated administrator profile, including one-time email confirmation. Mailpit received a staff invitation and the confirmation at the new address. The isolated API accepted the profile update, rejected a blank name and invalid current password, and rejected confirmation replay.
- [x] Implement verified email login and password recovery, with expiring, single-use challenges and Keycloak sessions. The isolated stack exercised access code, magic link, recovery, neutral public request responses, single-use behavior and revoked refresh sessions.
- [x] Verify API and web tests and synchronize the local deployment. Passed 16 JUnit, 15 Vitest, 8 governance tests, typechecking and the production Angular build. Chromium verified profile changes, access by code and recovery from a link opened in the same tab. Flyway applied V8 and all four VPS checks returned HTTP 200.
- [ ] Activate the configured SMTP relay and JWT provider in the existing local realm. Real SMTP credentials are pending. The JWT provider has been exercised in the disposable realm. The Admin REST scope is active in the local realm.
- [x] Enable SMTP password authentication for Gmail. The API used OAuth2 by default and received SMTP 535. The local deployment now uses the configured password mechanisms, and Gmail returned SMTP 235 in an authentication-only STARTTLS check. API tests and the VPS health checks passed.
