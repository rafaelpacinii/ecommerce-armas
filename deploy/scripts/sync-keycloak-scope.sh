#!/usr/bin/env sh
# Reconcile the required Admin REST audience on an already-imported local realm.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
cd "$ROOT_DIR"

docker compose exec -T keycloak bash -s -- "${1:-ecommerce-armas}" "${2:-ecommerce-armas-backend}" <<'KEYCLOAK'
set -eu
umask 077
realm=$1
client_name=$2
config=$(mktemp)
trap 'rm -f "$config"' EXIT

kc() { /opt/keycloak/bin/kcadm.sh "$@" --config "$config"; }
find_id() {
  while IFS=, read -r id name; do
    if [[ "$name" == "$1" ]]; then
      printf '%s\n' "$id"
      return
    fi
  done
}

kc config credentials --server http://keycloak:8080 --realm master \
  --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD"
clients=$(kc get clients -r "$realm" -q "clientId=$client_name" --fields id,clientId --format csv --noquotes)
client=$(find_id "$client_name" <<< "$clients")
scopes=$(kc get client-scopes -r "$realm" --fields id,name --format csv --noquotes)
scope=$(find_id kc-admin-api <<< "$scopes")
if [[ -z "$client" || -z "$scope" ]]; then
  printf '%s\n' 'Keycloak backend client or built-in kc-admin-api scope is missing.' >&2
  exit 1
fi

optional=$(kc get "clients/$client/optional-client-scopes" -r "$realm" --fields id,name --format csv --noquotes)
default=$(kc get "clients/$client/default-client-scopes" -r "$realm" --fields id,name --format csv --noquotes)
if [[ -z "$(find_id kc-admin-api <<< "$optional")" && -z "$(find_id kc-admin-api <<< "$default")" ]]; then
  kc update "clients/$client/optional-client-scopes/$scope" -r "$realm" -n
fi
printf '%s\n' 'Keycloak backend client has the kc-admin-api scope.'
KEYCLOAK
