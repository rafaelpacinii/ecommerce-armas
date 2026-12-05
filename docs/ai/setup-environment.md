# Environment & Local VPS Setup Guide

Follow [DEPLOY_VPS_LOCAL.md](../DEPLOY_VPS_LOCAL.md) and [AGENTS.md](../../AGENTS.md).

1. Run `sh deploy/scripts/setup-vps.sh` to validate Docker/OpenSSL, generate `.env` with strong random DB credentials, and generate RSA 2048 PKCS#8 keys in `.secrets/`.
2. Start the private-network stack via `docker compose up -d --build` (only `${HTTP_PORT:-80}:80` is published on the host).
3. For split local dev without Nginx, copy `api/src/main/resources/application.properties.example` to `application.properties` and run Quarkus on `:8080` and Angular on `:4200`.
