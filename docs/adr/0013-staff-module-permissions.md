# 0013. Authorize staff modules from local grants

Accepted on 2026-12-11.

Keycloak authenticates staff and supplies realm roles. The application resolves
the active account by subject and checks local grants for each module request.
Changes take effect on the next request. The client refreshes its menu on
session renewal and after editing its own permissions. Its route guards provide
navigation feedback only.

A general administrator has all eight grants. Job title and refund authority
remain independent. Delegated managers must hold both the current and proposed
grants of the target. Updates lock staff rows in ID order before counting active
general administrators. This serializes infrequent staff edits and protects the
last general administrator from concurrent demotions.

V16 adds two association tables with stable integer module IDs. Existing staff
receive all grants. Older outstanding invitations and new invitations without
a selection grant only overview and profile access. Reissuing replaces the
selection. Activation copies the grants before deleting the invitation.
New modules require an explicit migration to update the checks and grant policy.

Back up PostgreSQL before rollout. Deploy the API and UI together. Older writers
ignore these tables and older APIs cannot enforce partial access. If recovery
is needed, restrict staff traffic, prefer a forward correction and use the
pre-upgrade database snapshot in an isolated restore for reconciliation.

## Verification

Run the integration test against a fresh disposable PostgreSQL 16 database
named `staff` followed by digits on localhost port 55439. Set the test
datasource username and password in the test process. The fixture activates
a staff account and changes the bootstrap account's grants. Use a fresh
database for each run.

```sh
cd api
./mvnw -B -Prelease -Dtest=EquipeIT \
  -Dquarkus.datasource.jdbc.url=jdbc:postgresql://localhost:55439/staff1 test
```

Run browser checks from the repository root with a local Chromium installation
for Playwright. The suite serves the production bundle with intercepted requests.

```sh
cd web
npm run build
npm run e2e -- e2e/admin-permissoes.spec.ts
```
