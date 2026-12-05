#!/usr/bin/env sh
# Idempotent bootstrap for local VPS simulation: validates tools, generates .env and RSA 2048 PKCS#8 keys.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
SECRETS_DIR="$ROOT_DIR/.secrets"
BACKUP_DIR="$ROOT_DIR/backups"
ENV_FILE="$ROOT_DIR/.env"
ENV_TEMPLATE="$ROOT_DIR/.env.example"

command -v openssl >/dev/null 2>&1 || { echo "ERROR: openssl is required." >&2; exit 1; }
command -v docker >/dev/null 2>&1 || echo "WARN: docker CLI not found in PATH; generating local secrets/env only."

mkdir -p "$SECRETS_DIR" "$BACKUP_DIR"
chmod 700 "$SECRETS_DIR" "$BACKUP_DIR"

PRIV_KEY="$SECRETS_DIR/jwt_private_key.pem"
PUB_KEY="$SECRETS_DIR/jwt_public_key.pem"

if [ ! -f "$PRIV_KEY" ] || [ ! -f "$PUB_KEY" ]; then
  echo "[setup-vps] Generating exclusive RSA 2048 PKCS#8 JWT keypair in .secrets/ ..."
  openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$PRIV_KEY"
  openssl rsa -in "$PRIV_KEY" -pubout -out "$PUB_KEY" >/dev/null 2>&1
  chmod 644 "$PRIV_KEY" "$PUB_KEY"
else
  echo "[setup-vps] Reusing existing JWT RSA PKCS#8 keypair in .secrets/"
fi

if [ ! -f "$ENV_FILE" ]; then
  DB_PASS=$(openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 36)
  sed "s|CHANGE_ME_VIA_SETUP_VPS_SH|$DB_PASS|g" "$ENV_TEMPLATE" > "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  echo "[setup-vps] Created .env with strong random PostgreSQL password."
else
  echo "[setup-vps] Reusing existing .env file."
fi

echo "[setup-vps] Ready. Start the stack with: docker compose up -d --build"
