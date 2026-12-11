# ADR 0003 — Brazilian PCE Firearm Legal Compliance & Hybrid Logistics Workflow

- **Status:** Accepted (`2026-12-05`)
- **Context:** Under Brazilian law (Lei 10.826/2003, Decretos 10.030/2019, 11.615/2023 and 12.345/2024), firearms cannot be shipped by Correios or standard couriers, nor handed over solely upon payment. Every unit carries a unique serial number and requires prior acquisition authorization, invoice issuance, 48-hour regulatory reporting, `CRAF` registration, and a `Guia de Tráfego` (`GT`).
- **Decision:**
  1. Model serialized physical inventory in `ExemplarArma` separate from commercial SKU `Arma`.
  2. Enforce two-stage documentary compliance (`ProcessoConformidade`): Stage 1 validates `AUTORIZACAO_AQUISICAO`; invoicing binds an `ExemplarArma` serial number, records `NotaFiscalPedido` (44-digit NF-e Mod-11), and tracks the 48h reporting window; Stage 2 validates `CRAF` + `GuiaTrafegoLogistica` before permitting logistics release.
  3. Support three legal delivery modalities (`ModalidadeEntregaPce`): in-store/partner pickup (`UnidadeRetirada`), airport `TECA` pickup (ANAC RBAC 175), and private carrier holding active Army `CR` for PCE transport (`TransportadoraPce` with UF coverage).
- **Implemented boundary:** Domain transitions enforce the recorded application checks. `BR-LEG-05` covers format and cross-field validation. Government registry verification and actual fulfillment are outside the current implementation. See the [current system state](../SYSTEM_STATE.md).
