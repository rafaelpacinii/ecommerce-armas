#!/usr/bin/env sh
# Idempotent bootstrap for local VPS simulation: generates credentials and the Keycloak realm import.
set -eu
umask 077

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
SECRETS_DIR="$ROOT_DIR/.secrets"
REALM_IMPORT_DIR="$SECRETS_DIR/realm-import"
BACKUP_DIR="$ROOT_DIR/backups"
ENV_FILE="$ROOT_DIR/.env"
ENV_TEMPLATE="$ROOT_DIR/.env.example"
REALM_TEMPLATE="$ROOT_DIR/deploy/keycloak/ecommerce-armas-realm.template.json"

command -v openssl >/dev/null 2>&1 || { echo "ERROR: openssl is required." >&2; exit 1; }
command -v docker >/dev/null 2>&1 || echo "WARN: docker CLI not found in PATH; generating local secrets/env only."

mkdir -p "$SECRETS_DIR" "$REALM_IMPORT_DIR" "$BACKUP_DIR"
chmod 700 "$SECRETS_DIR" "$BACKUP_DIR"
chmod 755 "$REALM_IMPORT_DIR"

rand_secret() {
  openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 36
}

if [ ! -f "$ENV_FILE" ]; then
  DB_PASS=$(rand_secret)
  MINIO_PASS=$(rand_secret)
  KC_DB_PASS=$(rand_secret)
  KC_SECRET=$(rand_secret)
  KC_ADMIN_PASS=$(rand_secret)
  MQ_PASS=$(openssl rand -hex 32)
  sed -e "s|CHANGE_ME_VIA_SETUP_VPS_SH|$DB_PASS|g" \
      -e "s|CHANGE_ME_MINIO_VIA_SETUP_VPS_SH|$MINIO_PASS|g" \
      -e "s|CHANGE_ME_KC_DB_VIA_SETUP_VPS_SH|$KC_DB_PASS|g" \
      -e "s|CHANGE_ME_KC_SECRET_VIA_SETUP_VPS_SH|$KC_SECRET|g" \
      -e "s|CHANGE_ME_KC_ADMIN_VIA_SETUP_VPS_SH|$KC_ADMIN_PASS|g" \
      -e "s|CHANGE_ME_RABBITMQ_VIA_SETUP_VPS_SH|$MQ_PASS|g" \
      "$ENV_TEMPLATE" > "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  echo "[setup-vps] Created .env with strong random PostgreSQL, MinIO, Keycloak, and RabbitMQ credentials."
else
  # Fill missing settings while preserving provisioned credentials.
  MINIO_PASS=$(rand_secret)
  KC_DB_PASS=$(rand_secret)
  KC_SECRET=$(rand_secret)
  KC_ADMIN_PASS=$(rand_secret)
  MQ_PASS=$(openssl rand -hex 32)
  TMP_ENV=$(mktemp)
  awk -v mpass="$MINIO_PASS" -v kcdb="$KC_DB_PASS" -v kcsec="$KC_SECRET" -v kcadm="$KC_ADMIN_PASS" -v mqpass="$MQ_PASS" '
    BEGIN {
      has_en=0; has_ep=0; has_bk=0; has_ak=0; has_sk=0;
      has_kdb=0; has_krl=0; has_kci=0; has_kcs=0; has_kad=0; has_kap=0; has_cks=0;
    }
    /^R2_ENABLED=/ { print "R2_ENABLED=true"; has_en=1; next }
    /^R2_ENDPOINT=/ { print ($0 == "R2_ENDPOINT=" ? "R2_ENDPOINT=http://minio:9000" : $0); has_ep=1; next }
    /^R2_BUCKET=/ { print ($0 == "R2_BUCKET=" ? "R2_BUCKET=ecommerce-armas-media" : $0); has_bk=1; next }
    /^R2_ACCESS_KEY_ID=/ { print ($0 == "R2_ACCESS_KEY_ID=" ? "R2_ACCESS_KEY_ID=armas_minio_admin" : $0); has_ak=1; next }
    /^R2_SECRET_ACCESS_KEY=/ {
      val = substr($0, index($0, "=") + 1)
      print (val == "" || val == "CHANGE_ME_MINIO_VIA_SETUP_VPS_SH") ? "R2_SECRET_ACCESS_KEY=" mpass : $0
      has_sk=1; next
    }
    /^KEYCLOAK_DB_PASSWORD=/ {
      val = substr($0, index($0, "=") + 1)
      print (val == "" || val == "CHANGE_ME_KC_DB_VIA_SETUP_VPS_SH") ? "KEYCLOAK_DB_PASSWORD=" kcdb : $0
      has_kdb=1; next
    }
    /^KEYCLOAK_REALM=/ { print ($0 == "KEYCLOAK_REALM=" ? "KEYCLOAK_REALM=ecommerce-armas" : $0); has_krl=1; next }
    /^KEYCLOAK_CLIENT_ID=/ { print ($0 == "KEYCLOAK_CLIENT_ID=" ? "KEYCLOAK_CLIENT_ID=ecommerce-armas-backend" : $0); has_kci=1; next }
    /^KEYCLOAK_CLIENT_SECRET=/ {
      val = substr($0, index($0, "=") + 1)
      print (val == "" || val == "CHANGE_ME_KC_SECRET_VIA_SETUP_VPS_SH") ? "KEYCLOAK_CLIENT_SECRET=" kcsec : $0
      has_kcs=1; next
    }
    /^KEYCLOAK_ADMIN=/ { print ($0 == "KEYCLOAK_ADMIN=" ? "KEYCLOAK_ADMIN=admin" : $0); has_kad=1; next }
    /^KEYCLOAK_ADMIN_PASSWORD=/ {
      val = substr($0, index($0, "=") + 1)
      print (val == "" || val == "CHANGE_ME_KC_ADMIN_VIA_SETUP_VPS_SH") ? "KEYCLOAK_ADMIN_PASSWORD=" kcadm : $0
      has_kap=1; next
    }
    /^AUTH_COOKIE_SECURE=/ { print $0; has_cks=1; next }
    /^RABBITMQ_ENABLED=/ { print $0; has_mqen=1; next }
    /^RABBITMQ_USER=/ { print $0; has_mqu=1; next }
    /^RABBITMQ_MGMT_PORT=/ { print $0; has_mqp=1; next }
    /^RABBITMQ_PASSWORD=/ {
      val = substr($0, index($0, "=") + 1)
      print (val == "" || val == "CHANGE_ME_RABBITMQ_VIA_SETUP_VPS_SH") ? "RABBITMQ_PASSWORD=" mqpass : $0
      has_mqpass=1; next
    }
    { print }
    END {
      if (!has_en) print "R2_ENABLED=true"
      if (!has_ep) print "R2_ENDPOINT=http://minio:9000"
      if (!has_bk) print "R2_BUCKET=ecommerce-armas-media"
      if (!has_ak) print "R2_ACCESS_KEY_ID=armas_minio_admin"
      if (!has_sk) print "R2_SECRET_ACCESS_KEY=" mpass
      if (!has_kdb) print "KEYCLOAK_DB_PASSWORD=" kcdb
      if (!has_krl) print "KEYCLOAK_REALM=ecommerce-armas"
      if (!has_kci) print "KEYCLOAK_CLIENT_ID=ecommerce-armas-backend"
      if (!has_kcs) print "KEYCLOAK_CLIENT_SECRET=" kcsec
      if (!has_kad) print "KEYCLOAK_ADMIN=admin"
      if (!has_kap) print "KEYCLOAK_ADMIN_PASSWORD=" kcadm
      if (!has_cks) print "AUTH_COOKIE_SECURE=false"
      if (!has_mqen) print "RABBITMQ_ENABLED=true"
      if (!has_mqu) print "RABBITMQ_USER=armas_mq"
      if (!has_mqpass) print "RABBITMQ_PASSWORD=" mqpass
      if (!has_mqp) print "RABBITMQ_MGMT_PORT=15672"
    }
  ' "$ENV_FILE" > "$TMP_ENV"
  mv "$TMP_ENV" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  echo "[setup-vps] Reconciled .env with PostgreSQL, MinIO, Keycloak, and RabbitMQ settings."
fi

python3 "$ROOT_DIR/deploy/scripts/render-realm.py" "$ROOT_DIR"
echo "[setup-vps] Ready. Start the stack with: docker compose up -d --build"
