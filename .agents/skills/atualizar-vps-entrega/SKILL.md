---
name: atualizar-vps-entrega
description: "Rebuild and synchronize modified Docker Compose VPS containers (api and/or web) after completing a Backend or Frontend delivery, preserving PostgreSQL and upload volumes and verifying health and OpenAPI endpoints. Always run at the end of a feature or fix delivery when Docker is active."
---

# Post-delivery VPS container synchronization (`atualizar-vps-entrega`)

Because the local VPS stack (`docker-compose.yml`) runs immutable production images
(`api` Quarkus fast-jar and `web` compiled Angular static bundle behind Nginx) without
source bind-mounts, completed source edits only appear at `http://localhost` after
rebuilding the affected container(s).

## When to use (and when NOT to rebuild)

1. **During rapid iterative coding/debugging:** Do **not** rebuild Docker images on
   every single line edit. Use `cd api && ./mvnw quarkus:dev` (`:8080`) or
   `cd web && npm start` (`:4200`) and unit tests (`ai_checks.py verify`) first.
2. **At the end of every completed delivery / feature / bugfix:** Once unit/build
   verifications pass for `api/` and/or `web/`, **always** run this skill so the
   running local VPS at `http://localhost` (and `/api/q/openapi` + `/api/q/swagger-ui/`)
   reflects the latest code immediately.

## Procedure

1. Run fast module checks for the modified scope first:
   - Backend touched: `python3 scripts/ai_checks.py verify --scope api`
   - Frontend touched: `python3 scripts/ai_checks.py verify --scope web`
2. Execute the selective, non-destructive VPS sync helper
   ([sync-vps.sh](../../../deploy/scripts/sync-vps.sh)):
   ```bash
   # Auto-detects changed module (api, web, or both) from Git status/diff:
   sh deploy/scripts/sync-vps.sh auto

   # Or target an explicit scope when needed:
   sh deploy/scripts/sync-vps.sh api
   sh deploy/scripts/sync-vps.sh web
   sh deploy/scripts/sync-vps.sh all
   ```
3. Verify the output of `sync-vps.sh`:
   - `postgres_data` and `uploads_data` named volumes remain intact (never run `docker compose down -v` unless the user explicitly asks to wipe the database).
   - If a new `VN__*.sql` migration was added in `api/src/main/resources/db/migration/`, inspect `docker compose logs --tail=40 api` to confirm Flyway applied `VN` cleanly.
   - Confirm `200 OK` on `/healthz`, `/api/q/health/ready`, `/api/q/openapi` and `/api/q/swagger-ui/`.
   - If Docker Desktop is stopped in WSL, report `sync-vps.sh` as **blocked** (never claim containers were updated without running the command).
4. Operational reference: [DEPLOY_VPS_LOCAL.md](../../../docs/DEPLOY_VPS_LOCAL.md).
