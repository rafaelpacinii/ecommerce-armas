# Master Roadmap — EcommerceArmas (`v1.0.0`)

Sequential and parallel delivery roadmap for the Unitins TP2 regulated firearm e-commerce platform.

| Phase | Scope | Owner | Status |
| :--- | :--- | :---: | :---: |
| **M0 — Legal Research & UML 3NF** | Brazilian PCE legislation dossier, 3NF Class Diagram (34 types, 36 enums, 6 UML relation types), Relational ER, Use Cases, Swimlane Activity, Sequence & Navigation diagrams. | Backend / Architect | **Completed (`2026-12-05`)** |
| **M1 — Governance, VPS Docker & DB (`V1`–`V4`)** | AI governance, `BUSINESS_RULES.md`, PostgreSQL 3NF Flyway migrations, seeded catalog/IBGE/PCE logistics, idempotent initial admin, RSA PKCS#8 `setup-vps.sh` & `backup-db.sh`. | Backend / Infra | **Active** |
| **M2 — Quarkus API, Compliance & Stripe** | Entities, enums/converters, Panache repositories, Mod-11 & SINARM/SIGMA format validators, SmallRye JWT, Catalog, Admin CRUDs, Transactional Checkout, Stripe `PaymentIntent` + Webhook, and 2-stage CRAF/GT Compliance. | Backend | **Active** |
| **M3 — Angular 22 Storefront & Portals** | Legal/Age Gate modal, Technical Catalog & filters, Auth & Profile/CR forms, Checkout + Stripe Elements UI, Customer Compliance Dossier uploads, and Admin/Armorer dashboards. | Frontend (Parallel) | **Ready via [FRONTEND_HANDOFF.md](FRONTEND_HANDOFF.md)** |
| **M4 — End-to-End VPS Validation & Packaging** | Live `docker compose up -d --build` on port `80`, HTTP smoke suite, DB backup/restart test, Playwright E2E, and `< 2 MB` dated academic ZIP. | Joint | **Planned** |
