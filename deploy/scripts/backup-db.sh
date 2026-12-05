#!/usr/bin/env sh
# Create compressed PostgreSQL backup (.sql.gz) from the running VPS Compose stack.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
BACKUP_DIR="$ROOT_DIR/backups"
mkdir -p "$BACKUP_DIR"

if [ -f "$ROOT_DIR/.env" ]; then
  # shellcheck disable=SC1091
  set -a
  . "$ROOT_DIR/.env"
  set +a
fi

DB_NAME=${POSTGRES_DB:-ecommerce_armas}
DB_USER=${POSTGRES_USER:-armas_app}
STAMP=$(date +%Y%m%d_%H%M%S)
OUT_FILE="$BACKUP_DIR/ecommerce_armas_${STAMP}.sql.gz"
TMP_FILE="${OUT_FILE}.tmp"

cleanup() {
  rm -f "$TMP_FILE"
}
trap cleanup EXIT

echo "[backup-db] Dumping database '$DB_NAME' to $OUT_FILE ..."
docker compose -f "$ROOT_DIR/docker-compose.yml" exec -T postgres \
  pg_dump -U "$DB_USER" -d "$DB_NAME" --clean --if-exists --no-owner --no-privileges \
  | gzip -9 > "$TMP_FILE"

gzip -t "$TMP_FILE"
SIZE_BYTES=$(wc -c < "$TMP_FILE" | tr -d ' ')
if [ "$SIZE_BYTES" -lt 200 ]; then
  echo "ERROR: Backup archive is unexpectedly small ($SIZE_BYTES bytes)." >&2
  exit 1
fi

chmod 600 "$TMP_FILE"
mv "$TMP_FILE" "$OUT_FILE"
echo "[backup-db] OK: $OUT_FILE ($SIZE_BYTES bytes)"
