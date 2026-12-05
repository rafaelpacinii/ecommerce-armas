# EcommerceArmas

Regulated Brazilian firearms (**PCE — Produtos Controlados pelo Exército**) e-commerce storefront, customer compliance portal, and armorer administration built with **Quarkus 3.40 (Java 17)**, **PostgreSQL 16 (3NF + Flyway)**, **SmallRye JWT (RSA 2048 PKCS#8)**, **Stripe Payments**, **Angular 22.2**, and a **Production-Like Local VPS Docker Stack (Nginx Reverse Proxy on `:80`)**.

## Quick Start — Local Production VPS Stack (Docker Compose)

```bash
sh deploy/scripts/setup-vps.sh
docker compose up -d --build
```

- **Storefront & Portals (Nginx SPA):** `http://localhost` (or `http://localhost:${HTTP_PORT}`)
- **Reverse-Proxied REST API:** `http://localhost/api` (healthcheck: `http://localhost/api/q/health/ready`)
- **Initial Administrator Bootstrap:** `admin@ecommerce-armas.local` / `Admin@Armas2026!` *(change password on first access via `PUT /api/auth/alterar-senha`)*.

Full operational commands, backups (`deploy/scripts/backup-db.sh`), secrets management (`/run/secrets/`) and Linux cloud VPS checklist: **[docs/DEPLOY_VPS_LOCAL.md](docs/DEPLOY_VPS_LOCAL.md)**.

## Architecture & Documentation

- **[Authoritative Business & Legal Rules (`BR-*`)](docs/BUSINESS_RULES.md)** — Lei 10.826/2003, Decretos 10.030/2019, 11.615/2023 & 12.345/2024, 25+ age gate, Mod-11 & SINARM/SIGMA document format rules, 2-stage compliance (`Autorização` → `NF-e + Série` → `CRAF + GT`), and hybrid PCE logistics.
- **[Complete 3NF Domain & UML Diagrams](docs/modelagem/README.md)** — Master Class Diagram (34 classes/interfaces, 36 integer-ID enums, all 6 UML relationships), Relational ER, Use Cases, Swimlane Activity, Sequence, and Navigation diagrams.
- **[Parallel Frontend Integration Contract](docs/FRONTEND_HANDOFF.md)** — REST endpoints, DTO shapes, enum tables, Stripe Elements flow, and Angular route guards.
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
