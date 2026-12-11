#!/usr/bin/env sh
# Rebuild and update modified VPS containers (api, web, or both) without losing DB/upload volumes.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
cd "$ROOT_DIR"

SCOPE=${1:-auto}

command -v docker >/dev/null 2>&1 || {
  echo "ERROR: docker CLI is not available. Start Docker Desktop (WSL 2 integration) first." >&2
  exit 1
}
docker info >/dev/null 2>&1 || {
  echo "ERROR: Docker daemon is not running. Start Docker Desktop and retry." >&2
  exit 1
}

if ! docker compose config -q >/dev/null 2>&1 || [ -z "$(docker compose ps -a -q keycloak)" ]; then
  sh "$ROOT_DIR/deploy/scripts/setup-vps.sh"
  docker compose config -q
fi

detect_services() {
  CHANGED=$(git status --porcelain --untracked-files=all 2>/dev/null | awk '{print $2}')
  if [ -z "$CHANGED" ] && git rev-parse --verify HEAD~1 >/dev/null 2>&1; then
    CHANGED=$(git diff --name-only HEAD~1..HEAD 2>/dev/null || true)
  fi

  NEED_API=0
  NEED_WEB=0
  for path in $CHANGED; do
    case "$path" in
      docker-compose.yml|.env.example|deploy/*)
        NEED_API=1
        NEED_WEB=1
        ;;
      api/*)
        NEED_API=1
        ;;
      web/*)
        NEED_WEB=1
        ;;
    esac
  done

  if [ "$NEED_API" -eq 0 ] && [ "$NEED_WEB" -eq 0 ]; then
    echo "api web"
  elif [ "$NEED_API" -eq 1 ] && [ "$NEED_WEB" -eq 1 ]; then
    echo "api web"
  elif [ "$NEED_API" -eq 1 ]; then
    echo "api"
  else
    echo "web"
  fi
}

case "$SCOPE" in
  auto) SERVICES=$(detect_services) ;;
  api)  SERVICES="api" ;;
  web)  SERVICES="web" ;;
  all)  SERVICES="api web" ;;
  *)
    echo "Usage: sh deploy/scripts/sync-vps.sh [auto|api|web|all]" >&2
    exit 1
    ;;
esac

# Ensure reverse proxy is also started if the stack has never been brought up yet
if ! docker compose ps --status running --services 2>/dev/null | grep -qx "web"; then
  SERVICES="api web"
fi

echo "[sync-vps] Rebuilding and updating container(s): $SERVICES (PostgreSQL & uploads volumes preserved) ..."
RUNNING_SERVICES=$(docker compose ps --status running --services)
ALREADY_RUNNING=true
for dependency in postgres keycloak minio rabbitmq; do
  if ! printf '%s\n' "$RUNNING_SERVICES" | grep -qx "$dependency"; then
    ALREADY_RUNNING=false
  fi
done
if [ "$ALREADY_RUNNING" = true ]; then
  case " $SERVICES " in
    *" api "*) docker compose up -d --wait rabbitmq ;;
  esac
  # shellcheck disable=SC2086
  docker compose up -d --build --wait --no-deps $SERVICES
else
  # shellcheck disable=SC2086
  docker compose up -d --build --wait $SERVICES
fi

PUBLISHED_PORT=$(docker compose port web 80 2>/dev/null | head -n 1 | awk -F: '{print $NF}' || true)
HTTP_PORT_VAL=${PUBLISHED_PORT:-80}

BASE_URL="http://localhost"
if [ "$HTTP_PORT_VAL" != "80" ]; then
  BASE_URL="http://localhost:${HTTP_PORT_VAL}"
fi

check_http() {
  URL="$1"
  CODE=$(curl -s -o /dev/null -w "%{http_code}" "$URL")
  if [ "$CODE" != "200" ]; then
    echo "ERROR: Smoke check failed for $URL (HTTP $CODE)" >&2
    exit 1
  fi
  echo "[sync-vps] OK ($CODE): $URL"
}

check_http "${BASE_URL}/healthz"
check_http "${BASE_URL}/api/q/health/ready"
check_http "${BASE_URL}/api/q/openapi"

SWAGGER_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/q/swagger-ui/")
if [ "$SWAGGER_CODE" = "200" ]; then
  echo "[sync-vps] OK (200): ${BASE_URL}/api/q/swagger-ui/"
fi

docker compose ps
echo "[sync-vps] VPS stack synchronized at ${BASE_URL}"
