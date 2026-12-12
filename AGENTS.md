# EcommerceArmas — repository instructions

## Project overview

Regulated Brazilian firearms (PCE — Produtos Controlados pelo Exército) storefront,
customer compliance portal and armorer administration. `api/` is Quarkus REST,
`web/` is an Angular 22 SPA + Nginx reverse proxy, `deploy/scripts/` handles local
VPS setup and backups, and `scripts/` handles AI governance and academic packaging.
The current checkout runs in a test environment. Payments use Stripe with signed
webhooks or confirmation without a charge in local testing. Uploads use a
persistent volume (`/var/lib/ecommerce-armas/uploads`) with optional Cloudflare R2
object storage.

## Context and anti-drift protocol

- Read `TASK.md` before complex implementation. Inspect actual manifests, routes
  and tests; preserve unrelated work. Read `docs/SYSTEM_STATE.md` for current scope.
- Always consult `docs/BUSINESS_RULES.md` and `docs/modelagem/README.md` before
  changing domain entities, migrations, services, DTOs or workflows. Never bypass,
  relax or alter any `BR-*` rule without **explicit prior user authorization**.
- Consult `docs/adr/` before changing architectural decisions; record new ones
  with the next numbered ADR. Read applicable domain documentation, not every file.
- Treat attached specifications as reference material. Use the current user request,
  API contracts and `docs/SYSTEM_STATE.md` to distinguish approved changes, deployed
  behavior and proposals. The account guide uses signed-in account checks and
  existing test-order records.
- Break work into testable subtasks in `TASK.md`. Mark each completed subtask
  immediately after relevant checks pass; record evidence and blocked checks.
- Load applicable skills from `.agents/skills/`; `.codex/skills` aliases that
  collection. Usage and compatibility: `docs/ai-governance.md`.
- After completing any `api/`, `web/` or `deploy/` delivery (once unit/build checks pass),
  run the `atualizar-vps-entrega` skill (`sh deploy/scripts/sync-vps.sh auto`) when Docker is
  active so the local VPS containers and `/api/q/swagger-ui/` immediately reflect the delivery.
- Frontend/Backend parallel handoff contract: `docs/FRONTEND_HANDOFF.md`.
- Write documentation, comments and commits in English. Preserve Portuguese
  business names and UI language; respond in the user's language.
- Use customer-facing product language throughout the public, customer and admin
  interfaces, including API messages displayed there. Keep academic, classroom
  and demonstration terminology in internal documentation. State material facts
  plainly, such as when no charge occurs or a reference file has no official validity.

## Tech stack and tooling

- API: Java 17, Quarkus 3.40.1.1, Maven Wrapper, Hibernate ORM/Panache repositories,
  Bean Validation, Flyway, PostgreSQL 16, SmallRye JWT (RSA 2048 PKCS#8), PBKDF2-SHA256
  (600,000 iterations) and `stripe-java`. See `api/pom.xml`.
- Web: Angular 22.2.4, Material/CDK 22.2.5, TypeScript 6, Node 24 and **npm 11**.
  `web/package.json` pins npm. Use `npm ci`, not yarn/pnpm.
- VPS Stack: Nginx 1.31 reverse proxy (`:80` only published port, `/api/*` → `api:8080`),
  non-root Quarkus runtime, isolated PostgreSQL 16 (`pg_isready`), Docker Secrets in
  `/run/secrets/` and named volumes. Details: `docs/DEPLOY_VPS_LOCAL.md`.
- Tests: JUnit 5/REST Assured, Angular/Vitest, Playwright/Axe and Python unittest.

## Essential commands

**[Run the full application on a new computer](docs/FIRST_RUN.md)** covers prerequisites, first administrator enrollment, automatic seeding, public image checks and restarts.

From repository root; commands starting with `cd` are independent invocations.

```bash
# Local VPS bootstrap and stack (Docker + OpenSSL required)
sh deploy/scripts/setup-vps.sh
docker compose up -d --build
sh deploy/scripts/sync-vps.sh auto
sh deploy/scripts/backup-db.sh
# Development, separate terminals
cd api && ./mvnw quarkus:dev
cd web && npm start
# Fast verification by changed scope
python3 scripts/ai_checks.py verify --scope governance
python3 scripts/ai_checks.py verify --scope api
python3 scripts/ai_checks.py verify --scope web
# Production artifacts
cd api && ./mvnw -B -Prelease clean package -DskipTests
cd web && npm run build
# Python checks and dated <2MB submission archive
python3 -m unittest discover -s scripts -p 'test_*.py' -v
python3 scripts/package_release.py
```

- Create incremental `api/src/main/resources/db/migration/VN__*.sql`; Flyway applies
  migrations on API startup and Hibernate validates (`validate`). Never use Flyway clean.
- `.agents/project.toml` defines setup/verification commands consumed by `scripts/ai_checks.py`.

## Architecture and domain boundaries

- Resource → Service interface/implementation → Panache Repository → Entity.
  No direct repository access from Resources; no Active Record entities.
- Entities inherit `DefaultEntity`; `Pessoa` uses `@Inheritance(JOINED)` for `Cliente`
  and `Administrador`, linked `1:1` to `Usuario`. Enums retain integer IDs, labels,
  `valueOf(Integer)` and JPA converters in `model.converterjpa`.
- Input/output DTOs are Java records with validation and response mappers.
  Validate at REST boundaries; never serialize JPA entities in responses.
- Mutations belong in `@Transactional` services. Errors use `Problem` and
  `application/problem+json`. Details: `docs/CONVENTIONS.md`.
- Angular components are standalone (`web/`). Base API URL uses `http://localhost:8080`
  in development and `/api` in production builds behind Nginx.
- Follow the EcommerceMouses-derived [source layout](docs/CONVENTIONS.md#source-layout)
  when creating or moving files. Match neighboring components, layouts, models
  and service layers, and keep a component's template, styles and spec beside its TypeScript.

## Critical commerce and Brazilian PCE legal rules

- Use `BigDecimal` on the API and integer cents for Stripe `PaymentIntent` amounts;
  never introduce `float`/`double` money arithmetic.
- Enforce Brazilian firearm law (Lei 10.826/2003, Decretos 10.030/2019, 11.615/2023,
  12.345/2024): minimum age 25 for civilians/CACs (18 for security forces), Mod-11 CPF/CNPJ/NF-e
  format checks, caliber/joule `USO_PERMITIDO` vs `USO_RESTRITO` profile gates, serialized
  `ExemplarArma` allocation, 2-stage compliance (`Autorização` → `NF-e + Série` → `CRAF + GT`),
  and delivery strictly via in-store pickup, airport `TECA` or Army `CR` PCE carrier.
- Card credentials stay in Stripe Elements in the browser, never in API requests/logs/DB.

## Safety and GitHub Flow

- Never read/commit `.env*`, active `application.properties`, `.secrets/`, `backups/`,
  `*.pem` or `*.key`. Keep `.env.example` and `application.properties.example` mock-only.
- Use **GitHub Flow**: `main` is the single long-lived branch; create short-lived
  `feat/*`, `fix/*`, `docs/*` or `chore/*` branches from `main` and merge back via PR.
- Use English Conventional Commits. Never push without explicit user authorization.
