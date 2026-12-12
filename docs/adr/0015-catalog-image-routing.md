# 0015. Serve catalog photos through the private Compose bucket

Accepted on 2026-12-12.

The public URLs stored in the database must work after a restart and on a fresh
installation. Nginx routes image requests under `/arquivos/armas/` and
`/arquivos/marcas/` to the API, including URLs returned by earlier uploads.
It also maps `/images/armas/` to the same API reader. The bucket stays private.
The Angular development server proxies both upload image prefixes to port 8080.

With S3 enabled at the Compose endpoint `http://minio:9000`, startup copies
missing packaged photos into `armas/` using conditional writes. The mount is
the installation source. Existing keys are preserved, so revised packaged
photos need new names. Startup needs the mounted directory and a working
bucket. Other providers retain the packaged file reader. An incomplete enabled
S3 configuration fails public uploads instead of silently splitting storage.

The editor uploads each file before saving the gallery. Saving replaces the
ordered associations in one database transaction. The first image is the cover.
Removing an image or abandoning the form leaves the existing orphan collection
policy in charge of physical deletion. Packaged names are outside that policy.
