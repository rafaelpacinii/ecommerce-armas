# UI Wireframes & Tactical Design Tokens (`docs/ui-wireframes/`)

Visual system guidelines for the `ecommerce-armas` Angular 22 storefront, customer compliance portal, and armorer dashboard.

## Design Direction & Accessibility

- **Aesthetic:** Regulated Precision / Tactical Institutional (`#0b1117` obsidian slate, `#1c2836` gunmetal surface, `#c89b3c` brass accent, `#e2e8f0` crisp foreground, `#16a34a` compliance approved, `#dc2626` restricted/alert).
- **Compliance First:** Clear badges for `USO PERMITIDO` vs `USO RESTRITO`, mandatory Art. 33 Lei 10.826/2003 legal declaration modal on first visit, and step-by-step documentary progress indicators (`Autorização` → `NF-e & Nº de Série` → `CRAF & Guia de Tráfego` → `Retirada/Entrega`).
- **Accessibility:** WCAG 2.1 AA contrast (`>= 4.5:1`), keyboard-navigable Reactive Forms, accessible error summaries, and `prefers-reduced-motion` support.
- Route map and screen transitions: see [diagrama-navegacao.puml](../modelagem/diagrama-navegacao.puml) (`diagrama-navegacao.png`) and [FRONTEND_HANDOFF.md](../FRONTEND_HANDOFF.md).
