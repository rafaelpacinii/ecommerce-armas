# Run the application on a new computer

Use this procedure for a fresh local test installation. It reproduces the initial
catalog and public artwork from the same revision. Each installation has its own
administrator, databases, sessions and private storage. Personal uploads, edits
made through the dashboard and order history stay on the original machine.
For an existing deployment, see [backup and recovery](DEPLOY_VPS_LOCAL.md)
before changing versions.

## 1. Prepare the computer

Use a Linux shell, macOS terminal or WSL2 with Docker Desktop integration.
On Windows, work inside the WSL home directory. Start Docker with Linux
containers and BuildKit. Install Git, Python 3.10+, OpenSSL, curl and Docker
Compose v2 with support for `up --wait`. The initial build needs internet
access. Docker supplies Java, Maven, Node, npm and all database services.

```sh
git --version
python3 --version
openssl version
curl --version
docker info >/dev/null
docker compose version
docker compose up --help | grep -- --wait
```

Clone the repository. To match a specific delivery, check out its commit or
tag before setup. For a source ZIP, extract it and open the directory that
contains `docker-compose.yml` instead. Run all remaining commands there.

```sh
git -c core.autocrlf=false clone https://github.com/rafaelpacinii/ecommerce-armas.git
cd ecommerce-armas
python3 scripts/verify_public_assets.py
```

The Python check also works in an extracted ZIP. It requires only the standard
library. Keep the project directory name stable because Compose uses it to
select persistent volumes by default.

## 2. Enroll the first administrator and start the stack

The defaults use HTTP port 80 and the loopback RabbitMQ console port 15672.
If either is busy, run the following **before** starting Compose and repeat
these exports in each new terminal. Use the matching origin in your browser.

```sh
export HTTP_PORT=8088 PUBLIC_ORIGIN=http://localhost:8088
export RABBITMQ_MGMT_PORT=15673
```

Use an interactive terminal. The installer generates local configuration and
secrets, then asks for an email and a unique password of 12–128 characters.
Save the credentials privately. Never copy or commit an active `.env`,
`.secrets/`, keys, backups or a local `application.properties`. The installer
creates what Compose needs. Leave the example files unchanged.

```sh
sh deploy/scripts/setup-vps.sh
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 300
docker compose ps -a
```

Expect seven healthy services (`postgres`, `identity-db`, `keycloak`, `minio`,
`rabbitmq`, `api`, `web`). The one-time bucket setup `minio-init` exits with
code 0. The first build and identity import can take several minutes.

## 3. Verify the installation

```sh
origin="${PUBLIC_ORIGIN:-http://localhost}"
curl -fsS "$origin/api/q/health/ready"
python3 scripts/verify_public_assets.py --origin "$origin"
```

Look for `UP` and a successful check of 37 images. Open [the storefront](http://localhost/)
and inspect the homepage and brand logos. Open [/login](http://localhost/login),
sign in with the administrator just enrolled and open [/admin](http://localhost/admin).
Sign out before testing a separate customer account through
[/cadastro](http://localhost/cadastro). Use fictitious test data. The links
above assume port 80.

The base stack uses local MinIO. No external storage account, SMTP server or
Stripe credentials are needed for startup and administrator login. For email
delivery or sandbox payment events, follow the [integration setup](DEPLOY_VPS_LOCAL.md#7-paymentintent-test-environment)
and [SMTP guide](DEPLOY_VPS_LOCAL.md#transactional-smtp-and-administrator-profile).
Keep those credentials private. Initial catalog publication follows the
[system state](SYSTEM_STATE.md).

## How the image seed works

On an empty application database, Flyway automatically runs the versioned
[migrations](../api/src/main/resources/db/migration/). V4 initializes catalog
data and V5 binds 10 gallery photos to eight records and five logos to brands.
Angular copies `web/public/` into the web build. Nginx serves those paths directly.
Compose also mounts the gallery read-only in the API. No SQL import or bucket
upload is needed. Restarts preserve changes and skip applied migrations.

| Directory under `web/public/` | Images |
| --- | ---: |
| `images/armas/` | 10 |
| `images/marcas/` | 5 |
| `images/banners/` | 4 |
| `images/brand/` | 2 |
| `images/institucional/` | 3 |
| `images/rito-legal/` | 5 |
| Root and `icons/` | 8 |

The verifier compares each file with [the SHA-256 inventory](../scripts/public-assets.sha256)
and checks V5 references. With `--origin` it also compares each HTTP response,
so an HTML fallback cannot pass as an image. When intentionally replacing
artwork, update the corresponding inventory entries using SHA-256 over the
original bytes. Keep existing migrations intact. Add a new migration for any
database URL changes.

## 4. Stop, resume and diagnose

```sh
docker compose stop
docker compose start
docker compose ps -a
```

- If a service is starting slowly, check `docker compose logs --tail=80 api keycloak web`
  locally. Redact sensitive values before sharing diagnostics. Retry
  `docker compose up -d --wait --wait-timeout 300` once dependencies are ready.
- If sign-in fails, check the origin and the original administrator credentials.
  Keycloak imports the realm only on first startup. Rerunning the installer
  preserves enrollment. Keep the generated configuration with its volumes.
- If a local image check fails, restore the indicated file from the same
  revision. If only HTTP fails, check the origin, rebuild with
  `docker compose up -d --build --wait web` and refresh the browser cache.
- Avoid volume deletion and Flyway clean. See the
  [deployment guide](DEPLOY_VPS_LOCAL.md) for coordinated backups and upgrades.
