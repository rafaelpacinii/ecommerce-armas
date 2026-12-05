# File Uploads — Local Persistent Volume & Optional Cloudflare R2

By default, `ecommerce-armas` stores validated firearm gallery images (`PNG`, `JPEG`, `WEBP`) and SINARM/SIGMA compliance documents (`PDF`, `PNG`, `JPEG`) in the persistent volume directory configured by `UPLOADS_DIR` (`/var/lib/ecommerce-armas/uploads` in VPS Docker).

When `R2_ENABLED=true`, uploads are stored in Cloudflare R2 S3-compatible object storage with magic-byte verification and orphan tracking in `imagem_r2_exclusao` (see [ADR 0002](../adr/0002-vps-docker-jwt-and-stripe-architecture.md)).
