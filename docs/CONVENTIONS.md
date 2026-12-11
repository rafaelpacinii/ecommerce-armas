# Conventions beyond automated checks

Read [repository policy](../AGENTS.md), [business rules](BUSINESS_RULES.md), and
[3NF domain models](modelagem/README.md) first. No `BR-*` business rule may be
altered without explicit prior user approval.

## Source layout

Use the EcommerceMouses file-placement conventions adopted in [ADR 0008](adr/0008-source-layout-from-ecommerce-mouses.md).

- Under `web/src/app/`, put screens and reusable UI in `components/`. Group
  administrative screens by resource. For independent CRUD screens use
  `components/<resource>/<entity>-list/<entity>-list.ts` and the equivalent
  `<entity>-form` path. Keep existing combined editors together where they share state.
- Put public screens in `components/storefront/`, account screens in
  `components/storefront/customer-portal/`, authentication UI in `components/auth/`
  and reusable UI in `components/shared/`. Use `layouts/<name>/<name>.ts` for
  route shells. Keep layout-specific pieces next to the shell.
- Give a component a kebab-case basename such as `cliente-list`. Keep `cliente-list.ts`,
  `cliente-list.html`, `cliente-list.css` and its `cliente-list.spec.ts` together.
  Reference the template and styles with `templateUrl` and `styleUrl`. A small
  inline template or style is appropriate when separate files add no clarity.
  Add a stylesheet only when the component has scoped styles and add tests for
  behavior that needs coverage.
- Put HTTP and application state in `services/*.service.ts`, and use
  `models/<domain>.model.ts` for shared DTOs, types and domain constants. Use
  `config/`, `guards/`, `interceptors/`, `directives/` and `utils/` for their
  respective responsibilities. Keep route groups in `resolvers/*.routes.ts`
  and functional resolvers in `resolvers/*.resolver.ts` where route preloading
  is part of the flow. Preserve URL precedence and loading boundaries during moves.
- In `api/src/main/java/br/unitins/tp2/`, put resources, services, repositories,
  entities and DTOs in their respective packages. Keep Java filenames matched
  to top-level types. Use separate request and response records for new API
  contracts and extend existing DTO groups where they own the contract. For a new
  application service boundary, put `*Service` and `*ServiceImpl` together in
  `service/`. Keep tests under the matching package in `api/src/test/java/`.
  The catalog order workflow uses these layers and retains its own DTO and repository.
- Keep infrastructure and VPS operations in `deploy/`, repository tooling in
  `scripts/` and shared decisions in `docs/adr/`. Place agent guidance under the
  existing entrypoints described in [AI governance](ai-governance.md).

## API contracts, security and persistence

- Packages live under `br.unitins.tp2`; domain entities, tables and columns retain
  Portuguese business names. Schema evolution uses incremental Flyway SQL files (`V1`–`V4`).
- Entities inherit `DefaultEntity`; `Pessoa` uses `@Inheritance(InheritanceType.JOINED)`
  for `Cliente` and `Administrador`, paired `1:1` with `Usuario`.
- Repositories implement `PanacheRepository<T>`. Follow Resource → Service → Repository.
- Request/response DTOs are immutable Java `record`s. Never return JPA entities directly.
- Errors return RFC 7807 `Problem` (`application/problem+json`) with `type`, `title`,
  `status`, `detail`, `instance` and `errors[{field, message}]`. Never leak SQL or stack traces.
- Public endpoints live under `/catalogo`, `/localidades`, `/logistica-pce/opcoes`,
  `/auth/{login,cadastro,refresh,logout}` and `/webhooks/stripe`. Admin operations
  require `@RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})`.
- Production runs behind Nginx reverse proxy (`/api/*` → `api:8080`) with forwarded
  headers enabled and RSA PKCS#8 JWT keys mounted read-only at `/run/secrets/`.

## Commerce, compliance and frontend alignment

- Monetary math uses `BigDecimal` (`HALF_UP`, scale 2) and exact `Long` cents for Stripe.
- Checkout acquires advisory locks on `chaveCheckout` and `PESSIMISTIC_WRITE` locks
  ordered by `arma.id ASC` to prevent deadlocks and overselling.
- Never allow shipment or pickup before `NotaFiscalPedido`, `ExemplarArma` serial
  allocation, `CRAF`, and `GuiaTrafegoLogistica` are validated (`BR-CMP-01`).
- Angular standalone components live in `web/` and read runtime `apiUrl` (`http://localhost:8080`
  in dev, `/api` in production Docker). Full DTO/endpoint contract: [FRONTEND_HANDOFF.md](FRONTEND_HANDOFF.md).
