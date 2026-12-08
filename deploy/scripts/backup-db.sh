#!/usr/bin/env sh
# Create compressed PostgreSQL backup (.sql.gz) from the running VPS Compose stack.
set -eu
umask 077

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
BACKUP_DIR="$ROOT_DIR/backups"
mkdir -p "$BACKUP_DIR"

STAMP=$(date +%Y%m%d_%H%M%S)
OUT_FILE="$BACKUP_DIR/ecommerce_armas_${STAMP}.sql.gz"
TMP_FILE=$(mktemp "$BACKUP_DIR/.dump.XXXXXXXX")
SQL_FILE=$(mktemp "$BACKUP_DIR/.sql.XXXXXXXX")

cleanup() {
  rm -f "$TMP_FILE" "$SQL_FILE"
}
trap cleanup EXIT

echo "[backup-db] Dumping the application database to $OUT_FILE ..."
docker compose -f "$ROOT_DIR/docker-compose.yml" exec -T postgres \
  sh -ec 'exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner --no-privileges' > "$SQL_FILE"
gzip -9c "$SQL_FILE" > "$TMP_FILE"

gzip -t "$TMP_FILE"
SIZE_BYTES=$(wc -c < "$TMP_FILE" | tr -d ' ')
if [ "$SIZE_BYTES" -lt 200 ]; then
  echo "ERROR: Backup archive is unexpectedly small ($SIZE_BYTES bytes)." >&2
  exit 1
fi

chmod 600 "$TMP_FILE"
mv "$TMP_FILE" "$OUT_FILE"
echo "[backup-db] OK: $OUT_FILE ($SIZE_BYTES bytes)"
