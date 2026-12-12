# EcommerceArmas

EcommerceArmas is a catalog, customer account, order tracking and administration application for the Brazilian controlled-products (PCE) domain. It uses **Quarkus 3.40 (Java 17)**, **PostgreSQL 16 (Flyway)**, **Keycloak OIDC**, **Angular 22.2**, and a local **Docker Compose** environment behind Nginx.

The current deployment supports local validation. Payments run in Stripe test mode, the catalog order workflow uses reference documents, and its internal receipts have no fiscal validity. The seeded order catalog is unpublished. See the [system state](docs/SYSTEM_STATE.md) for the implemented scope.

**Como funciona** shows the customer's account progress and the recorded stage
of existing test orders. Customers can return to the guide from a technical
catalog record or **Minha conta**.

## Quick Start — Local Validation Stack (Docker Compose)

**[Run the full application on a new computer](docs/FIRST_RUN.md)** covers prerequisites, first administrator enrollment, automatic seeding, public image checks and restarts.

```bash
sh deploy/scripts/setup-vps.sh
docker compose up -d --build
```

- **Storefront & Portals (Nginx SPA):** `http://localhost` (or `http://localhost:${HTTP_PORT}`)
- **Reverse-Proxied REST API:** `http://localhost/api` (healthcheck: `http://localhost/api/q/health/ready`)
- The installer prompts for the first administrator’s email and password. For unattended setup supply `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD`. Staff can issue single-use invitations from the administrative dashboard.

Existing installations require a coordinated backup and realm migration before upgrading. [Deployment and recovery guide](docs/DEPLOY_VPS_LOCAL.md)

## Architecture & Documentation

- **[Business Rules and Domain Constraints (`BR-*`)](docs/BUSINESS_RULES.md)** — Rules recorded for the project, including identity, catalog, order review, and test settlement safeguards.
- **[Data Model and UML Diagrams](docs/modelagem/README.md)** — Relational and class baselines, use cases, activity, sequence, and navigation views.
- **[Parallel Frontend Integration Contract](docs/FRONTEND_HANDOFF.md)** — REST endpoints, DTO shapes, enum tables, Stripe sandbox flow, and Angular route guards.
- **[Engineering Conventions](docs/CONVENTIONS.md)** | **[System State](docs/SYSTEM_STATE.md)** | **[Roadmap](docs/ROADMAP.md)** | **[AI Governance](docs/ai-governance.md)** | **[API Guide](api/README.md)** | **[Web Guide](web/README.md)**.

## Local Development & Verification

```bash
# Governance & Python suite
python3 scripts/ai_checks.py verify --scope governance
python3 -m unittest discover -s scripts -p 'test_*.py' -v

# Backend API (dev mode on :8080; unit tests & release build)
cd api && ./mvnw -B -Prelease test
cd api && ./mvnw -B -Prelease clean package -DskipTests

# Frontend SPA (dev mode on :4200; typecheck & production build)
cd web && npm ci && npm run build

# Academic submission archive (< 2 MB deterministic ZIP)
python3 scripts/package_release.py
```

[MIT License](LICENSE.md).
