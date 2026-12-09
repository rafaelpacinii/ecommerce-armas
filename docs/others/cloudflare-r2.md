# File Uploads — Local Persistent Volume & Optional Cloudflare R2

By default, `ecommerce-armas` stores validated firearm gallery images (`PNG`, `JPEG`, `WEBP`) and SINARM/SIGMA compliance documents (`PDF`, `PNG`, `JPEG`) in the persistent volume directory configured by `UPLOADS_DIR` (`/var/lib/ecommerce-armas/uploads` in VPS Docker).

When `R2_ENABLED=true`, uploads are stored in Cloudflare R2 S3-compatible object storage with magic-byte verification and orphan tracking in `imagem_r2_exclusao` (see [ADR 0002](../adr/0002-vps-docker-jwt-and-stripe-architecture.md)).

## Public originals and orphan retention

Public uploads use either the configured S3 bucket or the local uploads directory. Private documents always use the local private volume and their order and uploader bindings. Public original downloads resolve the stored gallery entry by product and image ID. The API reads managed uploads through the storage adapter. Packaged gallery photos come from the read-only Compose mount `/opt/catalogo-imagens`, configurable via `CATALOGO_IMAGENS_DIRETORIO` (development default `../web/public/images/armas` from the API working directory). External URLs are never fetched for download.

Administrator cleanup scans one page under `armas/` or `marcas/` and only considers names matching the uploader's UUIDv4 and JPEG, PNG or WebP extension conventions. The default grace period is 24 hours. Configure a positive ISO-8601 duration through `STORAGE_R2_ORPHAN_GRACE`. Local mode reports cleanup unavailable. Operate these two prefixes exclusively for application uploads.

The API checks gallery, brand, transport, invoice, evidence, guide and payment references, including inactive records. New links take a shared PostgreSQL transaction lock. Deletion takes the matching exclusive lock, checks references again and commits a reservation in `imagem_r2_exclusao` before calling S3. A conditional delete uses the inspected ETag. A provider failure leaves the reservation in place so an administrator can safely retry. A successful deletion also retains the reservation to prevent late association to the deleted key. New uploads use fresh UUIDs. Lifecycle controls apply to associations written by the application.
