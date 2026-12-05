# Conventions beyond automated checks

Read [repository policy](../AGENTS.md), [business rules](BUSINESS_RULES.md), and
[3NF domain models](modelagem/README.md) first. No `BR-*` business rule may be
altered without explicit prior user approval.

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
