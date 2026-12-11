# Local Deployment and Recovery Guide (`Docker Compose`)

This guide covers installation, administration and recovery of the local validation environment for `ecommerce-armas`. Its payment endpoints use test mode and catalog orders use reference files.

---

## 1. Arquitetura da Stack VPS (`docker-compose.yml`)

The stack exposes the web entry point on `${HTTP_PORT:-80}:80` and binds RabbitMQ management to host loopback. PostgreSQL, Keycloak, MinIO and AMQP use `db_private_net`. The reverse proxy reaches the API over `app_private_net`.

1. **`web` (Nginx 1.31 Reverse Proxy + SPA Angular 22):**
   - Public HTTP entry point (`http://localhost` or `http://localhost:${HTTP_PORT}`).
   - Serve a SPA em `/` com `try_files $uri $uri/ /index.html`, cache longo imutável (`1y`) para bundles com hash, compressão `gzip`, headers de segurança (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) e `client_max_body_size 10M`.
   - Encaminha `/api/*` internamente para `http://api:8080/` propagando `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host` e `X-Forwarded-Prefix`.
2. **`api` (Quarkus 3.40 Multi-Stage Non-Root Runtime):**
   - Compilado em imagem Maven/JDK e executado em imagem runtime enxuta como **usuário não-root (`UID 185`)**, sem porta exposta no host.
   - Persiste uploads validados (imagens de armas e PDFs de compliance SINARM/SIGMA) no volume nomeado `uploads_data` (`/var/lib/ecommerce-armas/uploads`).
   - Healthcheck ativo em `/q/health/ready` validando a conectividade real com o PostgreSQL.
3. **`postgres` (PostgreSQL 16 Alpine):**
   - Sem exposição da porta `5432` no host; dados persistidos no volume nomeado `postgres_data`.
   - Flyway applies the versioned migrations for an empty database. The container health check uses `pg_isready`.
4. **`minio` + `minio-init` (PGSTY SILO, S3-compatible storage):**
   - Provides local S3-compatible object storage through the AWS SDK `S3Client` (`pathStyleAccessEnabled=true`).
   - Isolado na rede interna `db_private_net` (sem expor portas `9000` nem `9001` no host), persistindo objetos no volume nomeado `minio_data`.
   - O container one-shot `minio-init` garante a criação idempotente do bucket privado `${R2_BUCKET:-ecommerce-armas-media}` na inicialização.
5. **`keycloak` + `identity-db` (Keycloak 26 OAuth 2.0 / OIDC IAM):**
   - Provedor de identidade isolado na rede interna `db_private_net` (zero chamadas diretas do Angular para o Keycloak).
   - Realm `ecommerce-armas` importado automaticamente com os papéis `ADMINISTRADOR`, `ARMEIRO_COMPLIANCE` e `CLIENTE`, client confidencial `ecommerce-armas-backend` e resource server `ecommerce-armas-api`.
   - Zero senhas ou hashes armazenados no PostgreSQL do e-commerce (`V6` remove `senha_hash`); sessão renovada e encerrada via cookie `HttpOnly` (`POST /api/auth/refresh` e `POST /api/auth/logout`).
6. **`rabbitmq` (RabbitMQ 4 Management):**
   - AMQP on port `5672` inside `db_private_net` and management on `127.0.0.1:${RABBITMQ_MGMT_PORT:-15672}`.
   - A separate bridge attached only to RabbitMQ lets Docker publish the management port to host loopback. AMQP has no published port.
   - Broker data and durable queues use `rabbitmq_data`. The API startup dependency checks `rabbitmq-diagnostics -q ping`.

---

## 2. Pré-requisitos e Subida Inicial (Bootstrap)

Certifique-se de ter **Docker Engine + Docker Compose v2** e **OpenSSL** e **Python 3** instalados.

```bash
# 1. Generate private configuration and enroll the first administrator
sh deploy/scripts/setup-vps.sh

# 2. Validar a configuração final do Docker Compose
docker compose config -q

# 3. Compilar imagens multi-stage e subir toda a VPS em background
docker compose up -d --build

# 4. Verificar status (todos os containers devem estar healthy)
docker compose ps
```

> **Porta alternativa:** Caso a porta `80` do seu computador já esteja ocupada por outro serviço local (ex.: Apache/WSL), basta ajustar `HTTP_PORT=8088` no arquivo `.env` gerado e acessar `http://localhost:8088`. Por padrão, `HTTP_PORT=80` (`http://localhost`).

---

## 3. Initial administrator and staff invitations

On a fresh installation run `sh deploy/scripts/setup-vps.sh` in a terminal. Enter the first administrator's email and a password of 12–128 characters. For unattended setup, supply `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` through the installer environment or private deployment configuration. Protect the generated realm import as a secret. Later setup runs preserve enrollment. Keycloak imports a realm only on its first start.

Sign in with that email and password. In the administrative dashboard, enter the next administrator's email and pass the displayed six-digit code to that person privately. The recipient enters their email on the login screen, then the code, a permanent password and fictitious profile data. An invitation expires after 15 minutes or five unsuccessful attempts. Reissuing it replaces the previous code.

For an existing realm take a complete backup before the V7 upgrade. Disable both former public demo identities in Keycloak, revoke their sessions and remove the master-admin credentials from the API environment. Enable service accounts on the confidential backend client and grant its service account the realm-management roles defined in the realm template. Provision a fresh staff identity with the administrator role through the existing realm operator. Bind the verified new subject and normalized email to the bootstrap local user in a maintenance transaction. Match the intended person and require the previous subject in the update predicate. Confirm exactly one row changed and exercise staff login before reopening access. Realm import does not rotate an already-imported account. For a non-seed pre-V6 identity without a subject, verify the owner through the institution, provision the correct realm identity, bind its exact subject in the same controlled manner and enroll the user's new password through Keycloak. Keep the operator, timestamp and local identity ID in the recovery record.

Keycloak 26.8.2 also requires the built-in `kc-admin-api` client scope on Admin REST tokens. On an already-imported local realm, run `sh deploy/scripts/sync-keycloak-scope.sh` with the Keycloak container running. The script uses the configured container operator and adds the scope only when missing. Pass the realm and client ID as arguments for a non-default deployment. [Keycloak upgrade guide](https://www.keycloak.org/docs/26.8.2/upgrading/#admin-rest-api-now-enforces-an-audience-check)

## 4. Comandos Operacionais do Dia a Dia

```bash
# Acompanhar logs em tempo real (todos os serviços ou apenas API)
docker compose logs -f
docker compose logs -f api

# Parar os containers preservando todos os dados e volumes
docker compose stop

# Reiniciar os serviços comprovando persistência
docker compose restart

# Atualizar seletivamente os containers após uma entrega (sem perder banco nem uploads)
sh deploy/scripts/sync-vps.sh auto   # ou: api | web | all

# Acessar contrato OpenAPI 3.1 e Swagger UI interativo (com botão Authorize Bearer JWT)
# - Especificação YAML/JSON: http://localhost/api/q/openapi  (?format=json)
# - Swagger UI Interativo:   http://localhost/api/q/swagger-ui/
```

---

### RabbitMQ order audits

On upgrade, take the PostgreSQL backup below before applying Flyway V15. Run
`sh deploy/scripts/setup-vps.sh` to provision a missing RabbitMQ password in
the existing private configuration. Repeated runs preserve a set password.
Then run `sh deploy/scripts/sync-vps.sh auto` to start RabbitMQ and rebuild the
API. Keep the credentials with the protected deployment configuration.

```sh
docker compose ps rabbitmq api
docker compose exec rabbitmq rabbitmq-diagnostics -q ping
docker compose exec rabbitmq rabbitmqctl list_queues name durable messages_ready messages_unacknowledged
docker compose logs --tail=100 rabbitmq api
```

Open `http://127.0.0.1:15672` locally and sign in with the configured
`RABBITMQ_USER` and `RABBITMQ_PASSWORD`. From another machine, open an SSH
tunnel first. Replace `operator@vps` with the SSH account and host, and adjust
the remote port if `RABBITMQ_MGMT_PORT` is customized.

```sh
ssh -N -L 15672:127.0.0.1:15672 operator@vps
```

The Management UI shows the `pedidos` fanout exchange bound to
`processar-pagamento` and `atualizar-estoque`. Their corresponding `.dlq`
queues receive rejected messages through `pedidos.dlx`. Investigate a rejected
message before replay and preserve its event ID. Replay to the original queue
using the default exchange and that queue's name as the routing key.

`RABBITMQ_ENABLED=false` disables the API channels after recreating the API.
Compose still starts the broker as a service dependency. The API can continue
serving orders if the connection drops after startup. Publication failures can
leave gaps in the audit timeline. Changing the bootstrap password after the
broker initializes requires rotating the existing RabbitMQ user as well.

V15 is additive and needs no backfill. For an application rollback, retain V15
and set `QUARKUS_FLYWAY_MIGRATE_AT_START=false` on the prior API container via a
Compose override. Its Flyway startup validation cannot resolve V15. Hibernate
still validates the prior entity mappings. Remove the override when rolling
forward. A recovery from a database snapshot includes the claims and timeline
entries present in that snapshot. The existing backup scripts exclude
`rabbitmq_data`. Take a separate protected snapshot of the stopped broker
volume if pending messages or dead-letter queues must survive a restore.

## 5. Backup Compactado e Restauração do Banco de Dados

### Gerar Backup (`.sql.gz`)

```bash
sh deploy/scripts/backup-db.sh
```
O arquivo é salvo automaticamente em `backups/ecommerce_armas_YYYYMMDD_HHMMSS.sql.gz` (diretório ignorado pelo Git) com verificação de integridade `gzip -t`.

### Restaurar um Backup

```bash
gunzip -c backups/ecommerce_armas_YYYYMMDD_HHMMSS.sql.gz | \
  docker compose exec -T postgres psql -U "${POSTGRES_USER:-armas_app}" -d "${POSTGRES_DB:-ecommerce_armas}"
```

---

## 6. Coordinated recovery for the local stack

Keep the deployment configuration, OIDC client secret, storage credentials and realm bootstrap materials in a separate protected secret backup. Protect and encrypt snapshots containing personal data. Before an upgrade, stop writes with `docker compose stop web api keycloak minio` while both PostgreSQL services are running. Run `sh deploy/scripts/backup-stack.sh`, then restart the source stack. The script publishes both PostgreSQL custom dumps, the complete local MinIO volume, the upload volume and checksums together. With an external S3/R2 endpoint, arrange an immutable provider snapshot at the same maintenance boundary and keep its recovery identifier with the database dumps. The local full-backup command refuses that configuration.

Restore a trusted snapshot into a **fresh recovery project** with the matching configuration, image versions and a free HTTP port. Use the same project name for every command in this block. Start only the databases before restoring.

```sh
export COMPOSE_PROJECT_NAME=armas-recovery
docker compose create
docker compose up -d --wait postgres identity-db
sh deploy/scripts/restore-stack.sh /path/to/trusted/stack-snapshot
docker compose up -d --wait
```

After restoration verify a non-seed staff or customer login and retrieve a known fictitious attachment as its owner. Check that another user is denied. If a component restore fails, keep the partial recovery project offline and retry in a fresh project. V7 quarantines historical document references of unknown provenance. Have the owner resubmit their files and a reviewer check them again. Retain the historical objects for reconciliation.

## 7. PaymentIntent test environment

Supply a sandbox secret key and the matching webhook signing secret as `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` through the private configuration. For a local test run, forward sandbox PaymentIntent events using `stripe listen --events payment_intent.succeeded,payment_intent.payment_failed --forward-to http://localhost/api/webhooks/stripe` (use the configured HTTP port). For this listener use its displayed signing secret. Configure snapshot events with the API version supported by the bundled Stripe SDK (`2026-11-18.endive`). The client requests a test payment without a charge. Only a signed test settlement with the expected amount and currency advances the record. Live credentials and live events are rejected. A closed order with a late settlement requires reconciliation.

## Transactional SMTP and administrator profile

Copy the SMTP block from `.env.example` into the local Compose `.env` and use the values supplied by the SMTP provider. `SMTP_FROM` must be an accepted sender. Set `AUTH_EMAIL_PUBLIC_URL` to the frontend's HTTPS origin, or the loopback HTTP origin for local development. Generate a separate `AUTH_EMAIL_SECRET` with `openssl rand -hex 32`. Keep the secret stable across restarts. Rotating it invalidates pending email challenges.

For submission on port 587, use `SMTP_TLS=false` and `SMTP_START_TLS=REQUIRED`. For implicit TLS on port 465, use `SMTP_TLS=true` and `SMTP_START_TLS=DISABLED`. Set `SMTP_ENABLED=true` to enable delivery. With SMTP disabled, the application still supports manually distributing an administrator invitation code. For Gmail with an app password, the default `SMTP_AUTH_METHODS` includes the password mechanisms `PLAIN` and `LOGIN`. It excludes the OAuth token mechanism `XOAUTH2`.

A new realm imported from the template includes the dedicated provider for access codes and magic links. For an existing realm, an operator enables the provider explicitly by running `sh deploy/scripts/sync-keycloak-email-login.sh`. The backend client also requires the built-in `kc-admin-api` scope and its existing service account user-management roles for identity updates. If the scope is missing from an existing local realm, an operator can apply it with `sh deploy/scripts/sync-keycloak-scope.sh`. After configuring the provider, set `AUTH_EMAIL_LOGIN_ENABLED=true` and run `sh deploy/scripts/sync-vps.sh api` to apply the environment.

Administrators and compliance users can open **Configurações → Perfil** to edit their display name, change their password or confirm a new login address. Customers can confirm their existing login address under **Minha conta → Dados pessoais**. A confirmed address enables recovery and, if configured, sign-in by email. A JWT authorization grant session is held in browser memory until the user leaves or reloads the page.

For local delivery checks, use an isolated SMTP capture server and synthetic recipients. `GET /api/auth/email/disponibilidade` reports the enabled application features without returning mail credentials.

## Storefront checkout in the Stripe test environment

The seeded order catalog is unpublished. Customers can follow past orders in **Minha conta → Meus pedidos** and staff can view them at `/admin/pedidos`. The account and order guide is at `/como-funciona`.

Configure the existing `STRIPE_SECRET_KEY` with a test key and `STRIPE_WEBHOOK_SECRET` with the signing secret for the storefront listener. `PUBLIC_ORIGIN` supplies the browser return URL. New local Stripe listeners forward `checkout.session.completed` to `http://localhost/api/compras/stripe/webhook`. The previous `/api/loja/stripe/webhook` address continues to accept events through the same handler. Use the signing secret of the configured listener. The Checkout page uses Stripe test card details. The application keeps the order pending until the verified event arrives. When the Stripe test configuration is absent, the storefront uses its internal test payment path.

[Stripe checkout fulfillment](https://docs.stripe.com/checkout/fulfillment) · [Test payment methods](https://docs.stripe.com/testing)
