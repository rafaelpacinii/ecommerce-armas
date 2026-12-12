# File Uploads — Local Persistent Volume & Optional Cloudflare R2

By default, `ecommerce-armas` stores validated firearm gallery images (`PNG`, `JPEG`, `WEBP`) and SINARM/SIGMA compliance documents (`PDF`, `PNG`, `JPEG`) in the persistent volume directory configured by `UPLOADS_DIR` (`/var/lib/ecommerce-armas/uploads` in VPS Docker).

When `R2_ENABLED=true`, uploads are stored in S3-compatible object storage (MinIO in Compose or Cloudflare R2) with magic-byte verification and orphan tracking in `imagem_r2_exclusao` (see [ADR 0002](../adr/0002-vps-docker-jwt-and-stripe-architecture.md)).

## Public originals and orphan retention

Public uploads use either the configured S3 bucket or the local uploads directory. Private documents always use the local private volume and their order and uploader bindings. Public original downloads resolve the stored gallery entry by product and image ID. The API reads managed uploads through the storage adapter. [Compose](../adr/0015-catalog-image-routing.md) seeds missing gallery photos into MinIO and reads them through the API. The installation source is the read-only Compose mount `/opt/catalogo-imagens`, configurable via `CATALOGO_IMAGENS_DIRETORIO` (development default `../web/public/images/armas` from the API working directory). External URLs are never fetched for download.

The API automatically scans the `armas/` and `marcas/` uploads in the local volume and any configured S3 bucket. It only considers filenames matching the uploader's UUIDv4 format and JPEG, PNG or WebP extensions. The default grace period is 24 hours for both storage backends. Configure it with a positive ISO-8601 duration in `STORAGE_R2_ORPHAN_GRACE`. `STORAGE_IMAGES_CLEANUP_INTERVAL` defaults to `1h`. Private documents, packaged images and local symbolic links are outside the sweep. Operate the two public prefixes exclusively for application uploads.

The API checks gallery, brand, transport, invoice, evidence, guide and payment references, including inactive records. New links take a shared PostgreSQL transaction lock. Deletion takes the matching exclusive lock, checks references again and commits a reservation in `imagem_r2_exclusao` before removing the file. S3 deletion uses the inspected ETag. Local deletion rechecks file identity and modification time. The next sweep retries failed deletions. Successful deletions retain their reservations to prevent late associations. New uploads use fresh UUIDs.
