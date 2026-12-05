# Active task — Initial architecture, Quarkus 3NF backend, Stripe & VPS stack (2026-12-05)

## Objective and scope

Scaffold `ecommerce-armas` alongside `ecommerce-mouses`, mirroring repository
governance, 3NF modeling, Quarkus 3.40 + PostgreSQL 16 + Flyway architecture,
Stripe payments, Brazilian PCE firearm legal compliance (Lei 10.826/2003,
Decretos 10.030/2019, 11.615/2023, 12.345/2024), local VPS Docker Compose stack
with single-port Nginx reverse proxy (`:80`), RSA PKCS#8 Docker Secrets, initial
PBKDF2-SHA256 administrator bootstrap, and Angular 22 frontend handoff shell.

- [x] Research Brazilian PCE firearm commerce & transport rules and model UML diagrams (`docs/modelagem/`).
- [x] Create root AI governance, `BUSINESS_RULES.md`, ADRs, `DEPLOY_VPS_LOCAL.md`, and `FRONTEND_HANDOFF.md`.
- [x] Implement Flyway migrations `V1`–`V4` (3NF schema, IBGE localities, catalog seeds, and idempotent admin user).
- [x] Implement 32 JPA entities, 36 integer-ID enums + JPA converters, and Panache repositories.
- [x] Implement `SenhaService` (PBKDF2 600k), SmallRye JWT RSA PKCS#8, Mod-11/PCE document validators, Stripe gateway, checkout, compliance, and file storage services.
- [x] Implement REST resources, `Problem` (`application/problem+json`) mappers, and JUnit 5 unit tests.
- [x] Configure VPS `docker-compose.yml`, Nginx reverse proxy, `deploy/scripts/{setup-vps.sh,backup-db.sh}`, Angular 22 shell (`web/`), and run full live Docker VPS verifications.

## Decisions aligned with user

- Project directory and slug: `ecommerce-armas`.
- Logistics (`ModalidadeEntregaPce`): Option A — Hybrid legal model supporting (1) in-store/partner club pickup, (2) airport cargo terminal (`TECA` ANAC RBAC 175), and (3) private carrier holding active Army `CR` for PCE transport.
- Catalog scope: exclusively serialized firearms (`Arma` + `ExemplarArma` + 3NF engineering tables).
- User hierarchy: `Pessoa` (`@Inheritance(JOINED)`) extended by `Cliente` and `Administrador`, linked `1:1` to `Usuario` (`PerfilUsuario`), authenticated via Quarkus SmallRye JWT RSA PKCS#8 + `PBKDF2WithHmacSHA256`.

## Verification evidence (2026-12-05)

- **PlantUML syntax & rendering:** 10 `.puml` diagrams checked via `plantuml.jar -checkonly` (exit 0) and rendered to `.png` in `docs/modelagem/`.
- **Quarkus API (`api/`):** `./mvnw -B -Prelease clean test` (175 classes compiled, 7/7 JUnit 5 tests passed including `V4` admin PBKDF2-SHA256 seed hash) and `./mvnw -B -Prelease package -DskipTests`.
- **Angular 22 SPA (`web/`):** `npm ci` (0 vulnerabilities), `npm exec -- tsc --noEmit -p tsconfig.app.json` (exit 0), `npm test -- --watch=false` (2/2 Vitest specs passed), and `npm run build` (`224.82 kB` initial bundle).
- **Live Local VPS Stack (`docker-compose.yml`):** `setup-vps.sh`, `docker compose config -q`, and `docker compose up -d --build --wait` succeeded; all 3 containers (`postgres`, `api` non-root `uid=185`, `web`) reached `healthy` with only host port `80` published; Flyway applied `V1`–`V4` cleanly; `http://localhost/` (SPA + gzip + security headers), `/admin/conformidade` (SPA fallback), `/api/q/health/ready` (`UP`), `/api/catalogo/armas`, `POST /api/auth/login` (`admin@ecommerce-armas.local`), `GET /api/auth/me` (`200`), `GET /api/admin/exemplares` (`200` with Bearer JWT, `401` without), `backup-db.sh` (`.sql.gz`), and `docker compose restart` all verified live.
- **AI Governance & Release Packaging:** `python3 scripts/check_ai_governance.py` (`PASS: 38 entrypoints, 13 skills`), `python3 -m unittest discover -s scripts -p 'test_*.py' -v` (13/13 passed), and `python3 scripts/package_release.py` (`< 500 KB` deterministic `.zip`).
