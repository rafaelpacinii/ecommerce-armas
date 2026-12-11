# Master Roadmap — EcommerceArmas (`v1.0.0`)

Engineering roadmap for the catalog, account, order tracking and administration application. Integration and acceptance checks described here run in the local test environment. See [system state](SYSTEM_STATE.md) for current implementation and payment limits.

| Phase | Scope | Owner | Status |
| :--- | :--- | :---: | :---: |
| **M0 — Legal Research & UML 3NF** | Brazilian PCE legislation dossier, 3NF Class Diagram (34 types, 36 enums, 6 UML relation types), Relational ER, Use Cases, Swimlane Activity, Sequence & Navigation diagrams. | Backend / Architect | **Completed (`2026-12-05`)** |
| **M1 — Governance, VPS Docker & DB (`V1`–`V4`)** | AI governance, `BUSINESS_RULES.md`, PostgreSQL 3NF Flyway migrations, seeded catalog/IBGE/PCE logistics, idempotent initial admin, RSA PKCS#8 `setup-vps.sh` & `backup-db.sh`. | Backend / Infra | **Active** |
| **M2 — Quarkus API, Compliance & Stripe** | Entities, enums/converters, Panache repositories, Mod-11 & SINARM/SIGMA format validators, SmallRye JWT, Catalog, Admin CRUDs, Transactional Checkout, Stripe `PaymentIntent` + Webhook, and 2-stage CRAF/GT Compliance. | Backend | **Active** |
| **M3 — Angular 22 Storefront & Portals** | Entry notice, technical catalog and filters, account forms and progress, checkout and order tracking in the test environment, and administration dashboards. | Frontend (Parallel) | **See [FRONTEND_HANDOFF.md](FRONTEND_HANDOFF.md)** |
| **M4 — End-to-End VPS Validation & Packaging** | Local Compose stack on port `80`, HTTP smoke suite, database recovery tests, Playwright E2E, and a dated submission archive under 2 MB. | Joint | **Planned** |
