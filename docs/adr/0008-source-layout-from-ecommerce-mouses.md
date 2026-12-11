# 0008. Source layout from EcommerceMouses

## Context

The projects share Quarkus and Angular boundaries. This audit compared their
current working trees using EcommerceMouses `develop` at `9c5b5f9` as the
reference. It inspected source folders, representative files, routing, tests,
deployment tooling and agent guidance. The requested scope is source organization,
with the existing application behavior and presentation as the baseline.

| Area | EcommerceMouses convention | EcommerceArmas decision |
| --- | --- | --- |
| Angular views and tests | `components/` grouped by storefront or resource. Same basename for TypeScript, template, styles and colocated specs. CRUD lists and forms have their own folders. | Adopt the folder and file layout. Keep existing standalone components, selectors and view content. |
| Angular infrastructure | `layouts/`, `config/`, `services/`, `models/`, `guards/`, `interceptors/` and `resolvers/` give each concern a home. | Adopt the same placement and domain model files. Keep existing route order, guards and lazy component boundaries. Existing directives and shared helpers live under `directives/` and `utils/`. |
| Quarkus | Java packages are named by layer, tests mirror the Java package, and service interfaces sit beside their implementations. | The layer boundaries already match. Document naming and placement for future work. Keep existing nested DTOs, concrete services and the isolated simulator package. |
| Infrastructure and automation | Identity and infrastructure files are grouped in `infra/`, with repository utilities under `scripts/`. | Keep the equivalent VPS separation in `deploy/` and `scripts/`. Compose bindings, provisioning and packaging already refer to those paths. |
| Documentation and agents | `AGENTS.md`, architecture rules, shared skills, agent entrypoints and ADRs provide the working conventions. | Use the existing entrypoints to point contributors to one source layout reference. Keep this repository's GitHub Flow. |

## Decision

Use the adopted [source layout](../CONVENTIONS.md#source-layout) for new files and
structural moves. Route and model modules follow their existing responsibilities
and contracts. Use the checked-in examples and this convention as the reference
for future work, including when the sibling checkout is unavailable.
