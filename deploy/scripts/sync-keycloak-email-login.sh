#!/usr/bin/env sh
# Configure the dedicated JWT authorization grant on an already-imported realm.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
cd "$ROOT_DIR"

docker compose exec -T keycloak bash -s -- "${1:-ecommerce-armas}" "${2:-ecommerce-armas-backend}" <<'KEYCLOAK'
set -eu
umask 077
realm=$1
client_name=$2
config=$(mktemp)
provider=$(mktemp)
trap 'rm -f "$config" "$provider"' EXIT

kc() { /opt/keycloak/bin/kcadm.sh "$@" --config "$config"; }

kc config credentials --server http://keycloak:8080 --realm master \
    --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD"
client=$(kc get clients -r "$realm" -q "clientId=$client_name" --fields id --format csv --noquotes)
if [[ ! "$client" =~ ^[[:alnum:]-]+$ ]]; then
    printf '%s\n' 'Expected exactly one Keycloak backend client.' >&2
    exit 1
fi

cat > "$provider" <<'JSON'
{
  "alias": "ecommerce-email",
  "displayName": "Arsenal Legal email login",
  "providerId": "jwt-authorization-grant",
  "enabled": true,
  "hideOnLogin": true,
  "trustEmail": false,
  "storeToken": false,
  "config": {
    "issuer": "http://api:8080/auth/email",
    "useJwksUrl": "true",
    "jwksUrl": "http://api:8080/auth/email/jwks",
    "jwtAuthorizationGrantEnabled": "true",
    "jwtAuthorizationGrantAssertionSignatureAlg": "RS256",
    "jwtAuthorizationGrantAssertionReuseAllowed": "false",
    "jwtAuthorizationGrantMaxAllowedAssertionExpiration": "60",
    "jwtAuthorizationGrantLimitAccessTokenExp": "false"
  }
}
JSON
providers=$(kc get identity-provider/instances -r "$realm" --fields alias --format csv --noquotes)
if grep -Fxq ecommerce-email <<< "$providers"; then
    kc update identity-provider/instances/ecommerce-email -r "$realm" -f "$provider"
else
    kc create identity-provider/instances -r "$realm" -f "$provider"
fi
kc update "clients/$client" -r "$realm" \
    -s 'attributes."oauth2.jwt.authorization.grant.enabled"="true"' \
    -s 'attributes."oauth2.jwt.authorization.grant.idp"="ecommerce-email"'
printf '%s\n' 'Keycloak JWT authorization grant configured for ecommerce-email.'
KEYCLOAK
