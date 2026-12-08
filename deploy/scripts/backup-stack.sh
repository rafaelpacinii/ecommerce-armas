#!/usr/bin/env sh
# Take a coordinated backup of a quiesced local Compose installation.
set -eu
umask 077
cd "$(dirname "$0")/../.."
mkdir -p backups
work=$(mktemp -d backups/.stack.XXXXXXXX)
trap 'rm -rf "$work"' EXIT
running=$(docker compose ps --status running --services)
for svc in api keycloak minio; do
    if echo "$running" | grep -qx "$svc"; then
        echo "Stop the API, Keycloak and MinIO before taking a coordinated backup." >&2
        exit 1
    fi
done
container_id() {
    id=$(docker compose ps -a -q "$1")
    [ -n "$id" ] || { echo "Missing container: $1" >&2; return 1; }
    echo "$id"
}
api_id=$(container_id api)
minio_id=$(container_id minio)
db_id=$(container_id postgres)
image=$(docker inspect --format '{{.Image}}' "$db_id")
endpoint=$(docker inspect --format '{{range .Config.Env}}{{if eq (index (split . "=") 0) "R2_ENDPOINT"}}{{println .}}{{end}}{{end}}' "$api_id")
case "$endpoint" in ''|R2_ENDPOINT=|R2_ENDPOINT=http://minio:9000) ;; *) echo "External storage requires a coordinated provider snapshot." >&2; exit 1 ;; esac
for svc in postgres identity-db; do
    docker compose exec -T "$svc" sh -ec 'exec pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "$work/$svc.dump"
    docker compose exec -T "$svc" pg_restore -l < "$work/$svc.dump" > /dev/null
done
docker run --rm --network none --volumes-from "$api_id:ro" --entrypoint tar "$image" -C /var/lib/ecommerce-armas/uploads -czf - . > "$work/uploads.tar.gz"
docker run --rm --network none --volumes-from "$minio_id:ro" --entrypoint tar "$image" -C /data -czf - . > "$work/minio.tar.gz"
(cd "$work" && tar -tzf uploads.tar.gz >/dev/null && tar -tzf minio.tar.gz >/dev/null && sha256sum *.dump *.tar.gz > SHA256SUMS)
out="backups/stack-$(date +%Y%m%d-%H%M%S)-${work##*.}"
mv "$work" "$out"
echo "Backup complete: $out"
