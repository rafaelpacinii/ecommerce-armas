---
trigger: always_on
description: "Synchronize local VPS Docker Compose containers after completing Backend or Frontend deliveries"
---

# Post-delivery VPS container sync rule

- During iterative coding, use fast local dev servers (`quarkus:dev` / `npm start`) and unit tests instead of rebuilding Docker images on every edit.
- Whenever a Backend (`api/`), Frontend (`web/`), or stack (`docker-compose.yml`, `deploy/`) delivery or task is completed and unit/build checks pass, activate [atualizar-vps-entrega](../skills/atualizar-vps-entrega/SKILL.md) and run `sh deploy/scripts/sync-vps.sh auto` so `http://localhost`, `/api/q/openapi` and `/api/q/swagger-ui/` stay up to date without losing PostgreSQL or upload volumes.
- If the Docker daemon is inactive, explicitly report the container sync step as blocked instead of skipping it silently.
