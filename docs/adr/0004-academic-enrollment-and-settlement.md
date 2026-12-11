# Identity enrollment, private evidence and test settlement

Accepted on 7 December 2026 for the local validation environment.

Keycloak owns passwords. Installation supplies the initial administrator's credentials. A local invitation is bound to a normalized email and its issuing administrator. Six-digit codes use SecureRandom, a keyed digest, a 15-minute lifetime, five serialized attempts and single-use activation. The login discovery response reveals only whether an active invitation exists. Established local identities bind to the subject of the configured issuer. Account recovery requires a separate operator action.

Only Stripe sandbox credentials and signed test events are accepted. The demo uses a provider-supplied test payment method. Academic review checks file structure and declared metadata using fictitious data. Private attachment references must belong to the authenticated customer's order. Historical references without recorded ownership require resubmission. Financial refunds preserve custody records once invoiced.

V7 adds two small tables and updates the two legacy seed accounts and earlier credential approvals. Apply during a maintenance window after a coordinated backup. An older binary must stay offline after migration because it does not enforce the new bindings. Recover the prior revision by restoring the coordinated snapshot into a separate environment. [Deployment and recovery](../DEPLOY_VPS_LOCAL.md)

## Dependency decisions

The Keycloak build pins the upstream 26.8.2 manifest and overlays the checksum-pinned Guava 33.7.2-jre patch at the location indexed by Quarkus. Trivy found CVE-2026-102554 in the original 33.6.0-jre archive. Staff enrollment and post-restore login were exercised with the replacement jar. Remove the overlay when a verified upstream image includes the patch. [Guava advisory](https://github.com/advisories/GHSA-xxph-c9ww-hj94)

Trivy also matched CVE-2026-91403 against OpenJDK in the upstream image. Red Hat delivers the RHEL fix through the system CA store. The scanned image contains the fixed RPM `ca-certificates-2026.2.92_v9.0.319-90.3.el9_8`. [Red Hat OpenJDK assessment](https://access.redhat.com/security/cve/CVE-2026-91403) and [CA package erratum](https://access.redhat.com/security/cve/CVE-2026-114406)

The Compose storage service retains the existing S3 endpoint, volume and credential settings and uses the maintained PGSTY SILO build. Trivy reported one high match against the upstream MinIO module in the pinned server. The fork documents both backports for CVE-2026-39414. The pinned client returned zero high or critical matches. The storage drill wrote an object on loopback, stopped the server, restored a copy of its volume and retrieved the original bytes. [SILO security advisories](https://silo.pigsty.io/about/security-advisories/)
