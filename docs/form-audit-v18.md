# Form audit for V18

The audit compares the Angular forms with the Java request records, service
checks and mapped column lengths. Existing checks are retained unless noted.

| Form | Findings and changes |
| --- | --- |
| credencial-form | Reject future issue dates and expired credentials. Require expiry for types 2–5. Recheck dates on approval. Update the same record for a renewed credential and resubmit it for review. |
| pedido-dossie | Derive type from stage, hide active submissions, show rejection reasons, check file size and dates, submit the guide atomically and require explicit confirmation. Limit cancellation to unpaid orders. |
| checkout | Mark address, delivery, terms and payment selection as required. Cap coupon code at 40. Preserve the conditional delivery selection checks. |
| cadastro | Mark required inputs and add name, occupation and email limits and a birth date ceiling. Retain profile age, CPF, phone pairing and password checks. |
| minha-conta | Apply address column lengths and mark mandatory address and contact fields. Link saved credentials to the update form. |
| arma-form | Match text limits and warranty ceiling to storage. Mark mandatory fields. |
| exemplar-form | Mark status as required and align API year and text bounds with the form. Preserve the conditional reason requirement. |
| logistica-form | Check CR format and expiry, nonnegative amounts, required selections and mapped lengths. |
| cupom-form | Reject reversed dates before submission. Permit equal endpoints and match description length to storage. |
| admin-marcas-categorias | Match name, support, reference and description limits. Mark required fields. |
| admin-calibres-engenharia | Mark required dropdowns and align numeric minimum and text limits. |
| admin-equipe | Mark invitation email as required. Existing email checks and 254-character limit agree. |
| admin-perfil | Mark the name as required. Existing 3–150-character checks agree. |
| admin-pedido-detalhe | Check guide dates and declaration, require a refund reason, bound fields and prevent reviewing an already decided submission. |

Vitest covers the dossier, credential update, coupon interval and inbox refresh.
Chromium uses synthetic responses for layout checks. Quarkus integration tests
use a disposable PostgreSQL database, test identities and simulated payment.
These tests do not exercise every individual field or a live payment provider.
