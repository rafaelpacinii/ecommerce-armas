# Frontend Parallel Handoff Contract (`web/` ↔ `api/`)

Authoritative integration guide enabling the **Frontend (Angular 22)** agent/developer to build all screens in `web/` in parallel with the **Backend (Quarkus)** without route, payload, or enum mismatches.

---

## 1. Base URL & Environment Routing

- **Local Dev (`ng serve` on `:4200`):** `web/public/config.json` → `{"apiUrl": "http://localhost:8080", "stripePublishableKey": ""}`.
- **VPS Docker (`http://localhost` on `:80`):** `web/docker/40-runtime-config.sh` injects `{"apiUrl": "/api", "stripePublishableKey": "..."}`.
- **Live OpenAPI & Swagger UI on VPS:** `http://localhost/api/q/openapi` (`?format=json`) and interactive Swagger UI at `http://localhost/api/q/swagger-ui/` (click **Authorize** and paste the JWT `accessToken` from `POST /api/auth/login`).
- **Post-Delivery Container Sync:** After finishing a Frontend screen/delivery, run `sh deploy/scripts/sync-vps.sh web` (or `/atualizar-vps-entrega`) so `http://localhost` serves the updated SPA immediately.
- **Rule:** Every Angular `HttpClient` call MUST prefix `ConfigService.apiUrl()` (never hardcode `http://localhost:8080` in services).
- **Auth Header:** Send `Authorization: Bearer <accessToken>` on authenticated endpoints. `POST /auth/login` and `POST /auth/cadastro` return `{ accessToken, expiresIn, trocaSenhaObrigatoria, usuario: { id, nomeCompleto, email, perfis, categoriaAdquirente } }`.

---

## 2. REST Endpoints Summary

### 2.1 Auth & Account (`/auth`)
- `POST /auth/etapa` accepts an email and returns whether an active staff invitation exists. Administrators issue codes through `POST /auth/convites`. Recipients choose a password through `POST /auth/convites/ativar`.
- `POST /auth/login` — `{ email, senha }` → `200 SessaoResponseDTO`
- `POST /auth/cadastro` — `{ nomeCompleto, cpf, dataNascimento, email, senha, categoriaAdquirenteId, ddd, telefone }` → `201 SessaoResponseDTO`
- `GET /auth/me` — `[Authenticated]` → `200 UsuarioLogadoResponseDTO`
- `PUT /auth/alterar-senha` — `[Authenticated]` `{ senhaAtual, novaSenha }` → `204 No Content`

### 2.2 Public Storefront Catalog & Logistics Simulation
- `GET /catalogo/armas` — query params: `busca`, `marcaId`, `categoriaId`, `calibreId`, `especieId`, `classificacaoLegalId`, `funcionamentoId`, `precoMin`, `precoMax`, `emEstoque`, `destaque`, `ordenar` (`recentes`, `menor-preco`, `maior-preco`, `nome`), `page`, `size` → `200 PageResponse<ArmaCatalogoResponseDTO>`
- `GET /catalogo/armas/destaques` → `200 List<ArmaCatalogoResponseDTO>`
- `GET /catalogo/armas/{id}` → `200 ArmaCatalogoResponseDTO`
- `GET /catalogo/filtros` → `200 CatalogoFacetasResponseDTO` (`marcas`, `categorias`, `calibres`, `especies`, `classificacoesLegais`, `regimesFuncionamento`, `precoMinimo`, `precoMaximo`)
- `GET /localidades/estados` & `GET /localidades/estados/{uf}/municipios`
- `GET /logistica-pce/opcoes?uf={UF}` → `200 OpcoesLogisticaPceResponseDTO` (`unidadesRetirada`, `unidadesTeca`, `transportadorasPce`)

### 2.3 Customer Portal (`/clientes/me`, `/desejos`, `/pedidos`)
- `GET /clientes/me` & `PUT /clientes/me` (`ClientePerfilDTO`)
- `GET /clientes/me/credenciais`, `POST /clientes/me/credenciais`, `DELETE /clientes/me/credenciais/{id}`
- `GET /clientes/me/enderecos`, `POST /clientes/me/enderecos`, `PUT /clientes/me/enderecos/{id}`, `DELETE /clientes/me/enderecos/{id}`
- `GET /desejos`, `PUT /desejos/{armaId}`, `DELETE /desejos/{armaId}`
- `POST /pedidos/revisao` — authoritative server preview of `subtotal`, `desconto`, `frete`, `seguroPce`, `total`, and legal eligibility validation!
- `POST /pedidos` — transactional checkout (`chaveCheckout`, `enderecoId`, `modalidadeEntregaId`, `unidadeRetiradaId`, `transportadoraPceId`, `codigoCupom`, `declaracaoTermosLegaisAceita`, `itens[{armaId, quantidade, precoEsperado}]`) → `201 PedidoResponseDTO`
- `GET /pedidos/me` & `GET /pedidos/me/{id}`
- `POST /pedidos/{id}/cancelamento` — while `AGUARDANDO_PAGAMENTO`
- `POST /pedidos/{id}/pagamentos/stripe` — `{ chaveIdempotencia, formaPagamentoId, simularAprovacaoImediata }` → `201 PagamentoResponseDTO` (use the sandbox test card and set `simularAprovacaoImediata` to false. The payment stays pending until a signed test webhook arrives.)
- `POST /pedidos/{id}/conformidade/documentos` — submit Stage 1 (`AUTORIZACAO_AQUISICAO`, `CREDENCIAL_CR_OU_FUNCIONAL`, `DOCUMENTO_IDENTIDADE_OFICIAL`) or Stage 2 (`CERTIFICADO_REGISTRO_CRAF`, `GUIA_TRAFEGO_TRANSITO`) metadata + optional file upload URL from `POST /arquivos/upload/{destino}`!

### 2.4 Admin & Armorer Compliance Portal (`@RolesAllowed({"ADMINISTRADOR", "ARMEIRO_COMPLIANCE"})`)
- CRUDs (`GET`, `POST`, `PUT`, `DELETE`): `/admin/paises`, `/admin/marcas`, `/admin/categorias`, `/admin/calibres`, `/admin/materiais`, `/admin/acabamentos`, `/admin/sistemas-mira`, `/admin/armas`, `/admin/exemplares`, `/admin/transportadoras-pce`, `/admin/unidades-retirada`, `/admin/cupons`, `/admin/clientes`.
- Compliance & Order Operations (`/admin/pedidos`):
  - `GET /admin/pedidos` & `GET /admin/pedidos/{id}`
  - `POST /admin/pedidos/{id}/documentos/{docId}/analise` (`aprovar` / `recusar` with `motivoRejeicao`)
  - `POST /admin/pedidos/{id}/faturamento-serie` (allocates `ExemplarArma` serial numbers + registers 44-digit `NotaFiscalPedido` + 48h SINARM/SIGMA protocol → moves to `FATURADO_AGUARDANDO_CRAF_GT`)
  - `POST /admin/pedidos/{id}/guia-trafego` (registers/verifies `GuiaTrafegoLogistica`)
  - `POST /admin/pedidos/{id}/liberacao-logistica` (verifies approved `CRAF` + `GT` → moves to `PRONTO_PARA_RETIRADA` or `EM_TRANSITO_PCE` with `codigoRastreio`)
  - `POST /admin/pedidos/{id}/entrega-titular` (verifies `recebedorCpfVerificado == cliente.cpf` → `ENTREGUE_AO_TITULAR`)
  - `POST /admin/pedidos/{id}/estorno` (executes Stripe refund / reversal + restores stock & serials → `REEMBOLSADO`)
- File Storage: `POST /arquivos/upload/{destino}` (`multipart/form-data`, `destino` in `armas`, `marcas`, `documentos`) & `GET /arquivos/{destino}/{nome}`.

---

## 3. Canonical TypeScript Interfaces

Ready-to-import TypeScript models matching all DTOs and enum IDs are pre-generated in `web/src/app/models/api.models.ts`. Errors always follow RFC 7807 `application/problem+json` (`{ title, status, detail, errors: [{ field, message }] }`).

## Phase 3 & IAM Additions (Keycloak OIDC, ViaCEP, MinIO S3, Reviews & Admin KPIs)

- **Backend-Mediated Keycloak OAuth 2.0 / OIDC:** Angular never calls Keycloak directly and never stores tokens in `localStorage`. `AuthService` keeps `accessToken` strictly in memory while Quarkus manages the `HttpOnly` refresh cookie (`armas_refresh`) across `POST /auth/login`, `POST /auth/cadastro`, `POST /auth/refresh`, `GET /auth/me`, `PUT /auth/alterar-senha`, and `POST /auth/logout` (revoking the Keycloak session). Migration `V6` drops `usuario.senha_hash` so zero passwords exist in PostgreSQL.
- **ViaCEP with Manual Fallback (`@PermitAll`):** `GET /localidades/cep/{cep}` returns `CepConsultaResponseDTO`. If ViaCEP is unreachable or the CEP is not found, the API returns `200 OK` with `encontrado: false`, `servicoDisponivel: false|true`, `preenchimentoManualPermitido: true`, and `POST/PUT /clientes/me/enderecos` accepts either `codigoIbge` OR manual `{ uf, municipioNome }`.
- **Domains & Payment Config (`@PermitAll`):** `GET /catalogo/dominios` (all domain Enums as `{id, nome, label}` maps) and `GET /pagamentos/config` (`{ stripeConfigurado, simuladorHabilitado, stripePublishableKey }`).
- **Verified Reviews:** `GET /catalogo/armas/{id}/avaliacoes` (`@PermitAll`) and `POST /catalogo/armas/{id}/avaliacoes` (`CLIENTE`/`ADMINISTRADOR`).
- **Customer Lists:** `GET /clientes/me/credenciais` and `GET /clientes/me/enderecos`.
- **Private document retrieval from the upload volume:** `GET /pedidos/{pedidoId}/documentos/{docId}/arquivo` (`@Authenticated`, owner or `ADMINISTRADOR`/`ARMEIRO_COMPLIANCE` only).
- **Admin Additions:** `GET /admin/dashboard/resumo`, `GET /admin/armas/{id}`, logical `DELETE` on 3NF admin resources, full CRUD `/admin/cupons`, and `PATCH /admin/clientes/{clienteId}/credenciais/{credId}/validacao`.
• Administrator enrollment and academic Stripe configuration follow [the deployment guide](DEPLOY_VPS_LOCAL.md).
