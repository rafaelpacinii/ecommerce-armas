# Guia Operacional — Instalação Local Simulando VPS de Produção (`Docker Compose`)

Este guia documenta a instalação, operação, credenciais iniciais, backup/restore e migração para nuvem da stack **VPS de Produção** do projeto `ecommerce-armas`.

---

## 1. Arquitetura da Stack VPS (`docker-compose.yml`)

A stack opera integralmente sobre uma rede privada isolada (`internal_vps_net`), publicando **exclusivamente uma única porta HTTP no host (`${HTTP_PORT:-80}:80`)**:

1. **`web` (Nginx 1.31 Reverse Proxy + SPA Angular 22):**
   - Único container exposto no host (`http://localhost` ou `http://localhost:${HTTP_PORT}`).
   - Serve a SPA em `/` com `try_files $uri $uri/ /index.html`, cache longo imutável (`1y`) para bundles com hash, compressão `gzip`, headers de segurança (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) e `client_max_body_size 10M`.
   - Encaminha `/api/*` internamente para `http://api:8080/` propagando `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host` e `X-Forwarded-Prefix`.
2. **`api` (Quarkus 3.40 Multi-Stage Non-Root Runtime):**
   - Compilado em imagem Maven/JDK e executado em imagem runtime enxuta como **usuário não-root (`UID 185`)**, sem porta exposta no host.
   - Assina e valida tokens JWT assimétricos **RSA 2048 PKCS#8** montados somente-leitura via **Docker Secrets** (`/run/secrets/jwt_private_key` e `/run/secrets/jwt_public_key`).
   - Persiste uploads validados (imagens de armas e PDFs de compliance SINARM/SIGMA) no volume nomeado `uploads_data` (`/var/lib/ecommerce-armas/uploads`).
   - Healthcheck ativo em `/q/health/ready` validando a conectividade real com o PostgreSQL.
3. **`postgres` (PostgreSQL 16 Alpine):**
   - Sem exposição da porta `5432` no host; dados persistidos no volume nomeado `postgres_data`.
   - Inicializado do zero pelas migrações Flyway (`V1` a `V5`), com healthcheck `pg_isready`.
4. **`minio` + `minio-init` (Object Storage S3/R2-compatível):**
   - Simula localmente Cloudflare R2 / DigitalOcean Spaces / AWS S3 via AWS SDK `S3Client` (`pathStyleAccessEnabled=true`).
   - Isolado na rede interna `db_private_net` (sem expor portas `9000` nem `9001` no host), persistindo objetos no volume nomeado `minio_data`.
   - O container one-shot `minio-init` garante a criação idempotente do bucket privado `${R2_BUCKET:-ecommerce-armas-media}` na inicialização.
5. **`keycloak` + `identity-db` (Keycloak 26 OAuth 2.0 / OIDC IAM):**
   - Provedor de identidade isolado na rede interna `db_private_net` (zero chamadas diretas do Angular para o Keycloak).
   - Realm `ecommerce-armas` importado automaticamente com os papéis `ADMINISTRADOR`, `ARMEIRO_COMPLIANCE` e `CLIENTE`, client confidencial `ecommerce-armas-backend` e resource server `ecommerce-armas-api`.
   - Zero senhas ou hashes armazenados no PostgreSQL do e-commerce (`V6` remove `senha_hash`); sessão renovada e encerrada via cookie `HttpOnly` (`POST /api/auth/refresh` e `POST /api/auth/logout`).

---

## 2. Pré-requisitos e Subida Inicial (Bootstrap)

Certifique-se de ter **Docker Engine + Docker Compose v2** e **OpenSSL** instalados.

```bash
# 1. Gerar .env com senhas aleatórias fortes e par de chaves RSA 2048 PKCS#8 (.secrets/)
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

## 3. Credenciais do Usuário Administrador Inicial (Bootstrap)

Na primeira subida em banco limpo, a migração idempotente `V4__seed_admin_e_dados_iniciais.sql` cadastra automaticamente o administrador/armeiro inicial utilizando o algoritmo `PBKDF2WithHmacSHA256` (`600.000` iterações):

- **Login (E-mail):** `admin@ecommerce-armas.local`
- **Senha Inicial:** `Admin@Armas2026!`
- **Perfis Atribuídos:** `ADMINISTRADOR (1)` e `ARMEIRO_COMPLIANCE (2)`
- **Flag de Segurança:** `troca_senha_obrigatoria = true`

> **IMPORTANTE — Troca de Senha no Primeiro Acesso:**
> Imediatamente após autenticar em `POST /api/auth/login`, altere a senha padrão chamando `PUT /api/auth/alterar-senha` (ou pela tela de perfil administrativo), o que grava um novo hash PBKDF2 exclusivo e desmarca `troca_senha_obrigatoria`.

---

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

## 6. Checklist para Deploy em VPS Linux na Nuvem com HTTPS (Produção Real)

1. Provisionar servidor Ubuntu/Debian LTS com firewall UFW liberando apenas `22/tcp` (SSH com chave), `80/tcp` e `443/tcp`.
2. Executar `sh deploy/scripts/setup-vps.sh` diretamente na VPS (nunca copiar chaves `.secrets/` de máquinas de desenvolvimento).
3. Preencher em `.env` as chaves `STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET` do ambiente desejado e `PUBLIC_ORIGIN=https://seudominio.com.br`.
4. Configurar certificado TLS Let's Encrypt (Certbot ou Caddy/Nginx TLS `443`) terminando HTTPS com `Strict-Transport-Security` (HSTS) e redirecionamento `301` de HTTP para HTTPS.
5. Realizar login imediato com `admin@ecommerce-armas.local` e rotacionar a senha inicial.
6. Agendar `deploy/scripts/backup-db.sh` no `cron` diário com cópia criptografada para bucket externo offsite.
