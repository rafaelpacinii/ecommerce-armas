#!/usr/bin/env sh
# Restore a coordinated snapshot into an empty, separately provisioned Compose project.
set -eu
snapshot=$(cd "${1:?Provide the snapshot directory}" && pwd)
: "${COMPOSE_PROJECT_NAME:?Set the name of the disposable recovery project}"
cd "$(dirname "$0")/../.."
(cd "$snapshot" && sha256sum -c SHA256SUMS)
running=$(docker compose ps --status running --services)
for svc in api minio keycloak; do
    if echo "$running" | grep -qx "$svc"; then
        echo "Recovery requires stopped writers." >&2
        exit 1
    fi
done
for svc in postgres identity-db; do
    objects=$(docker compose exec -T "$svc" sh -ec 'psql -XAt -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<'SQL'
SELECT count(*) FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema');
SQL
)
    [ "$objects" = 0 ] || { echo "Database is occupied: $svc" >&2; exit 1; }
    docker compose exec -T "$svc" pg_restore -l < "$snapshot/$svc.dump" >/dev/null
done
image=$(docker inspect --format '{{.Image}}' "$(docker compose ps -q postgres)")
api=$(docker compose ps -aq api)
minio=$(docker compose ps -aq minio)
check_volume() {
    docker run --rm --network none --volumes-from "$1:ro" --entrypoint sh "$image" -ec 'test -z "$(ls -A "$1")"' sh "$2"
}
check_volume "$api" /var/lib/ecommerce-armas/uploads
check_volume "$minio" /data
for svc in postgres identity-db; do
    docker compose exec -T "$svc" sh -ec 'exec pg_restore --exit-on-error --single-transaction --no-owner --no-acl -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$snapshot/$svc.dump"
done
docker run --rm -i --network none --volumes-from "$api" --entrypoint tar "$image" -C /var/lib/ecommerce-armas/uploads -xzf - < "$snapshot/uploads.tar.gz"
docker run --rm -i --network none --volumes-from "$minio" --entrypoint tar "$image" -C /data -xzf - < "$snapshot/minio.tar.gz"
echo "Restore complete in $COMPOSE_PROJECT_NAME."
