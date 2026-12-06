# Arsenal Legal — Design System Dark Tactical & 14 Architectural SVG Wireframes

Unified visual identity, scroll choreography specifications (**Serko.ai** + **Framer**), structured technical catalog layout (**Nexus Cellular**), dark command backoffice, and **14 vector SVG wireframes (`1440 px`)** for `ecommerce-armas`.

- Route transitions & guards: see [diagrama-navegacao.puml](../modelagem/diagrama-navegacao.puml) (`diagrama-navegacao.png`) and [FRONTEND_HANDOFF.md](../FRONTEND_HANDOFF.md).

---

## 1. Core Design Tokens (Obsidian, Gunmetal & Brushed Brass)

| Token | Value | Role & WCAG Contrast |
| :--- | :--- | :--- |
| `--bg-obsidian` | `#090c10` | Global canvas, translucent header & Admin sidebar |
| `--bg-graphite` | `#11161f` | Alternating sections, toolbars & table headers |
| `--surface-gunmetal` | `#171e2a` | Bento tiles, product cards, dialogs & form panels |
| `--surface-stage` | `#1d2635` | Seamless photographic stage for WebP firearm renders |
| `--accent-brass` | `#d4a853` | Primary CTAs, active timeline & focus rings (`9.8:1` AAA with `#090c10` ink) |
| `--text-titanium` | `#f1f5f9` | Headlines, prices & primary labels (`16.8:1` AAA) |
| `--text-slate` | `#94a3b8` | Metadata, SKUs & engineering specs (`7.1:1` AA+) |

---

## 2. Complete SVG Wireframe Index (`00`–`13`)

1. **[00-design-system-tokens.svg](./00-design-system-tokens.svg)** — Palette swatches, typography, regulatory badges (`USO PERMITIDO` / `USO RESTRITO`), buttons, reactive inputs, Framer spotlight card & 2-stage compliance stepper.
2. **[01-modal-gate-legal-e-home.svg](./01-modal-gate-legal-e-home.svg)** — Art. 33 legal gate modal, scale-on-scroll Hero, brand marquee, Serko.ai sticky 4-act scrollytelling timeline & Framer spotlight Bento grid.
3. **[02-storefront-catalogo.svg](./02-storefront-catalogo.svg)** — Nexus Cellular technical catalog with sticky 3NF facet sidebar, active filter chips & `Grid` / `Spec List` view switcher.
4. **[03-storefront-detalhe-arma.svg](./03-storefront-detalhe-arma.svg)** — Multi-angle stage, ballistic joule badges, eligible buyer profile matrix, 3NF engineering table & verified reviews.
5. **[04-storefront-carrinho.svg](./04-storefront-carrinho.svg)** — Acquisition cart, vault stock limits, UF PCE logistics estimator & coupon `TIROLEGAL5`.
6. **[05-checkout-regulamentado-pce.svg](./05-checkout-regulamentado-pce.svg)** — Regulated checkout: DSA safe address, In-Store / Airport TECA / Army CR PCE Carrier selector, authoritative summary & legal declaration.
7. **[06-pagamento-stripe-e-simulador.svg](./06-pagamento-stripe-e-simulador.svg)** — 30-min stock reservation countdown, Stripe Payment Element Dark, PIX QR Code & classroom demo simulator.
8. **[07-portal-cliente-pedido-dossie-craf-gt.svg](./07-portal-cliente-pedido-dossie-craf-gt.svg)** — Customer 2-stage compliance dossier: Stage 1 Authorization, allocated physical serial (`TBR90411A`) + 44-digit NF-e, Stage 2 CRAF + Guia de Tráfego (`GT`) & audit trail.
9. **[08-portal-cliente-perfil-credenciais-enderecos.svg](./08-portal-cliente-perfil-credenciais-enderecos.svg)** — Customer profile, CR/Functional credentials & guard addresses with DSA safe guidance.
10. **[09-auth-login-e-troca-senha.svg](./09-auth-login-e-troca-senha.svg)** — Unified login & first-access mandatory password rotation (`trocaSenhaObrigatoria`).
11. **[10-auth-cadastro-cliente.svg](./10-auth-cadastro-cliente.svg)** — Customer registration with Mod-11 CPF check, legal age rules (`25+` civil/CAC, `18+` security forces) & buyer category.
12. **[11-admin-dashboard-e-fila-compliance.svg](./11-admin-dashboard-e-fila-compliance.svg)** — Executive dark command center, SLA KPIs & compliance queue table.
13. **[12-admin-inspecao-armeiro-nf-serie-entrega.svg](./12-admin-inspecao-armeiro-nf-serie-entrega.svg)** — Split-pane Armorer desk: authenticated PDF/image viewer, verdict, NF-e + vault serial allocation, GT logistics release & personal CPF holder handover.
14. **[13-admin-catalogo-armas-e-cofre-exemplares.svg](./13-admin-catalogo-armas-e-cofre-exemplares.svg)** — Admin 3NF firearm CRUD, multipart media upload & serialized vault (`ExemplarArma`) management.
