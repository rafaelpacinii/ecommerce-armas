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

### 2.2 Public Catalog and Logistics Options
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
- `POST /pedidos/{id}/pagamentos/stripe` — `{ chaveIdempotencia, formaPagamentoId, simularAprovacaoImediata }` → `201 PagamentoResponseDTO` (use card (1) or Pix (2) in the sandbox and set `simularAprovacaoImediata` to false. The payment stays pending until a signed test webhook arrives.)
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
- File Storage: `POST /arquivos/upload/{destino}` (`multipart/form-data`, `destino` in `armas`, `marcas`, `documentos`) & public `GET /arquivos/{destino}/{nome}` for images only. Brand uploads require `TABELAS_REFERENCIA`, gallery uploads require `CATALOGO_ARMAS`. Save the returned URL unchanged. The gallery editor sends zero-based positions with the cover first.

---

## 3. Canonical TypeScript Interfaces

Import TypeScript DTOs and enum IDs from the matching domain module under `web/src/app/models/`. Shared API errors use `api.model.ts` and follow RFC 7807 `application/problem+json` (`{ title, status, detail, errors: [{ field, message }] }`).

The UUID-based catalog order workflow uses `pedido-catalogo.model.ts` and `ComprasApiService`. Its `/compras` API covers the published catalog, account eligibility, reference files, customer orders and staff orders. The earlier `/loja` API continues to route to the same handlers. [Catalog order module naming](adr/0009-catalog-order-module-naming.md)

## Phase 3 & IAM Additions (Keycloak OIDC, ViaCEP, MinIO S3, Reviews & Admin KPIs)

- **Backend-Mediated Keycloak OAuth 2.0 / OIDC:** Angular never calls Keycloak directly and never stores tokens in `localStorage`. `AuthService` keeps `accessToken` strictly in memory while Quarkus manages the `HttpOnly` refresh cookie (`armas_refresh`) across `POST /auth/login`, `POST /auth/cadastro`, `POST /auth/refresh`, `GET /auth/me`, `PUT /auth/alterar-senha`, and `POST /auth/logout` (revoking the Keycloak session). Migration `V6` drops `usuario.senha_hash` so zero passwords exist in PostgreSQL.
- **ViaCEP with Manual Fallback (`@PermitAll`):** `GET /localidades/cep/{cep}` returns `CepConsultaResponseDTO`. If ViaCEP is unreachable or the CEP is not found, the API returns `200 OK` with `encontrado: false`, `servicoDisponivel: false|true`, `preenchimentoManualPermitido: true`, and `POST/PUT /clientes/me/enderecos` accepts either `codigoIbge` OR manual `{ uf, municipioNome }`.
- **Domains & Payment Config (`@PermitAll`):** `GET /catalogo/dominios` (all domain Enums as `{id, nome, label}` maps) and `GET /pagamentos/config` (`{ stripeConfigurado, simuladorHabilitado, stripePublishableKey }`).
- **Verified Reviews:** `GET /catalogo/armas/{id}/avaliacoes` (`@PermitAll`) and `POST /catalogo/armas/{id}/avaliacoes` (`CLIENTE`/`ADMINISTRADOR`).
- **Customer Lists:** `GET /clientes/me/credenciais` and `GET /clientes/me/enderecos`.
- **Private document retrieval from the upload volume:** `GET /pedidos/{pedidoId}/documentos/{docId}/arquivo` (`@Authenticated`, owner or `ADMINISTRADOR`/`ARMEIRO_COMPLIANCE` only).
- **Admin Additions:** `GET /admin/dashboard/resumo`, `GET /admin/armas/{id}`, logical `DELETE` on 3NF admin resources, full CRUD `/admin/cupons`, and `PATCH /admin/clientes/{clienteId}/credenciais/{credId}/validacao`.
- Administrator enrollment and Stripe test configuration follow the [local deployment guide](DEPLOY_VPS_LOCAL.md).

## Account maintenance and public media

| Operation | HTTP contract | Angular entry point |
| --- | --- | --- |
| Edit personal contacts | `PUT /clientes/me/contatos` accepts `ocupacaoLicita`, the complete `telefones` array and the last read `versao`. Returns the updated profile. Empty phones clears the list. | Minha conta → Dados pessoais |
| Find customers | `GET /admin/clientes/pagina?busca=&ordenar=nome&page=0&size=20` returns `PageResponse<ClienteResumoDTO>` with ID, name, active status and record version. Search accepts a name fragment or CPF digits. Sort accepts `nome`, `nome-desc` and `recentes`. | Administração → Clientes e credenciais |
| Read or edit an individual | `GET /admin/clientes/{id}` for locally authorized staff. `PUT /admin/clientes/{id}/contatos` requires `ADMINISTRADOR` and uses the owner contact payload. An outdated version returns 409. | The edit icon opens `/admin/clientes/{id}/detalhes`. Reopen the record to refresh its version after a conflict. |
| Browse personal history | `GET /pedidos/me/pagina?ordenar=recentes&page=0&size=20` returns order ID, code, creation time, status and item names/quantities scoped to the authenticated customer. `antigos` reverses chronological order. | Minha conta → Meus pedidos |
| Remove saved personal data | Existing owned DELETE routes for addresses and favorites. Address deletion retains order snapshots and the last address. Credential deletion accepts only a pre-submission record. | Endereços and Favoritos under Minha conta |
| Preview or download an original | `GET /admin/armas/{produto}/imagens/{imagem}/original` returns an attachment to staff if both IDs match the association, including inactive records. | Administração → Armas do catálogo. Brands also provide preview and download actions. |

Numbered API collections start at page zero, accept sizes 1–50, break sort ties by ID and return the nearest available page when a requested page exceeds the result set. Their previous array endpoints remain available. The API [cleans up orphan uploads automatically](others/cloudflare-r2.md#public-originals-and-orphan-retention).

The contact forms display registered identity fields for reference and send only occupation and phones. Customer enrollment uses Keycloak. Administrative contact maintenance updates contacts. The customer list offers a separate active switch to administrators. The order dossier retains its existing private upload flow. A submitted or reviewed credential cannot be removed or returned to a draft for deletion.

### Account progress and test orders

`/cadastro` keeps existing account creation validation and continues to
`/como-funciona` after success. The same guide is linked from technical records
and **Minha conta**. It reads `GET /compras/elegibilidade` and the session's
`emailVerificado` field to render current account progress. The first pending
step has `aria-current="step"`. A required password change can return to the
guide after success. Email confirmation is optional, and the application uses
the existing **Minha conta → Dados pessoais** screen to request it.

The storefront checks cart eligibility through authenticated
`GET /pedidos/me/aptidao-carrinho?arma=<id>`. The response lists requested
model IDs that pass the current customer and model checks. The catalogue,
detail and quantity controls wait for this result before allowing increases.
The detail shows the account guidance link when the check returns a pending
status. A restricted model badge links to
`/como-funciona?arma=<reference>` for classification and account status.

The guide has four linkable chapters at `#conta`, `#catalogo`, `#teste` and
`#historico`. Its index follows the active chapter while the full content
remains in the document. Chapter links focus their destination below the
sticky header and the layout supports reduced motion.

For a customer who can open their personal area, the guide lists recent
numeric-order records from `GET /pedidos/me/pagina`. Each row shows the status
returned by the API and links to the existing detail. The account history
provides access to both order modules. Visitors and staff receive the public
account guidance.

Administrative create and edit screens use `/admin/{collection}/novo` and
`/admin/{collection}/:slug`. Categories use their registered slug.
Other catalog and administrative records use a readable label and a stable
numeric suffix. Address and vault references use generic labels to
keep personal data and serial numbers out of the URL. A label change keeps
previous reference-based URLs usable. Existing numeric links still resolve.
The API retains its numeric identifiers.
Staff with `EQUIPE_ACESSOS` list and edit grants at `/admin/equipe`.
Invitations are listed under **Configurações** and begin at
`/admin/equipe/novo`. Staff change their password in **Meu perfil** at
`/admin/perfil`. The password form precedes the email form. Staff with a
temporary password go to this profile before opening other admin screens.
Customer addresses
use `/minha-conta/enderecos/novo` and `/minha-conta/enderecos/:referencia`. Checkout
links to the same creation screen and selects the newly saved address on return.

The private customer account opens at `/minha-conta/meus-pedidos`. The menu
also links to `/minha-conta/dados-pessoais`, `/minha-conta/credenciais`,
`/minha-conta/enderecos`, and `/minha-conta/favoritos`. The account root
redirects legacy `?secao=` links to their corresponding sections.

Customer order dossier, payment and administrative detail routes use the
business order code, for example `/minha-conta/meus-pedidos/PED-2026-441015/detalhes`,
`/minha-conta/meus-pedidos/PED-2026-441015/pagamento` and `/admin/pedidos/PED-2026-441015`.
Catalog orders retain their UUIDs. Previous customer order URLs remain usable
with their query parameters, including Stripe return status. Read-only API
aliases at `/pedidos/me/codigo/{codigo}` and `/admin/pedidos/codigo/{codigo}`
apply the existing owner and staff restrictions. Customers change
their passwords in **Dados pessoais**. Required password rotation directs
customers to the same form before the rest of the private account opens.

Catalog filter links use readable slugs, the one-based `pagina` and the page
limit `itens`. Category slugs are generated when absent and kept on a rename
that omits the slug. Legacy filter IDs and zero-based `page` links still resolve.
The product page requests reviews in pages and fetches the aggregate separately
with `somenteResumo=true`.


## Administrative list state and activation

Customer detail links use `/admin/clientes/{id}/detalhes`. See [ADR 0012](adr/0012-browser-route-segments.md).

Administrative list links use `pagina` (one-based), `itens`, and the relevant
filters, such as `ativo=sim`, `status=aguardando-pagamento`, or
`aba=unidades`. Tab names and enum filters use readable values, and the vault
uses the model slug. Free-text searches in customer, order and vault lists
stay in the page state because they accept customer names, CPF or serial
numbers.

The **Ativo?** column updates eligible catalog, logistics and coupon records
through `PATCH /admin/{collection}/{id}/ativo` with `{ ativo, versao }`.
The customer switch requires `ADMINISTRADOR` and keeps the independent
`Usuario.statusConta` flag. An outdated version returns 409. The vault and
order lists keep their lifecycle statuses. Edit forms provide image preview
and download for records with media.

## Serialized inventory and feedback (V17)

- Model requests omit `quantidadeEstoque`. Model and unit PUT requests require the version returned by GET. A manual status change requires `motivo`.
- `GET /admin/exemplares/{id}/movimentacoes` returns newest-first state IDs, optional order and administrator IDs, reason and timestamp.
- Staff order details include `itens[].numerosSerieReservados`. The invoice POST accepts `numerosSerie` as a list of distinct serials for all units. Omitting the list confirms the reservations. Customer responses omit the values until invoicing.
- `POST /admin/pedidos/{id}/cancelar-nf-devolucao` accepts `motivo` and exactly one of `chaveDevolucao` or `protocoloCancelamento`. The response retains the invoice and reports `notaFiscal.alocacaoEncerrada`.
- `FeedbackModalService.erro` and `.sucesso` queue action results across navigation. Each promise resolves on dismissal. Keep guidance, field errors and read retries next to their controls.

## Staff inbox and submissions (V18)

Paths below are relative to the API base. The administrative layout owns the
stream and destroys it on exit. The two module grants filter the result sets.

- GET /admin/notificacoes returns up to 50 recent notifications plus the unread count across all visible rows.
- GET /admin/pendencias-abertas returns current items with group, title, target ID and route. Reading a notification leaves the queue unchanged.
- PATCH /admin/notificacoes/{id}/lida and PATCH /admin/notificacoes/ler-todas return 204.
- GET /admin/notificacoes/stream emits heartbeat and atualizar SSE data frames.
- GET /admin/dashboard/resumo includes credenciaisAguardandoAnalise.
- PUT /clientes/me/credenciais/{id} accepts the credential form with unchanged type and number.
- POST /pedidos/{id}/conformidade/documentos accepts authorization or CRAF in the matching stage. Dates and a private attachment are mandatory. Stage and duplicate conflicts return 409.
- POST /pedidos/{id}/conformidade/guia-trafego accepts the customer guide and its uploaded file reference in one transaction.
