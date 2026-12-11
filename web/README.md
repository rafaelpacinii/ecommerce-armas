# EcommerceArmas Web (`web/`)

Angular 22.2 standalone SPA for the catalog, customer account, order tracking and administration. It uses Angular Material, signals, Reactive Forms and an Nginx reverse proxy. The current payment screens use the [test environment](../docs/SYSTEM_STATE.md#catalog-orders-and-test-payments).

The enrollment form continues to `/como-funciona`. The guide shows the
account checklist and existing test-order status using the signed-in
customer's records. [Route and API contract](../docs/FRONTEND_HANDOFF.md#account-progress-and-test-orders)

## Environment API Routing

- **Development (`npm start` on `http://localhost:4200`):** reads `public/config.json` (`"apiUrl": "http://localhost:8080"`).
- **Production / VPS Docker (`http://localhost`):** `docker/40-runtime-config.sh` writes `"apiUrl": "/api"` so all requests traverse the same-origin Nginx `/api/*` reverse proxy.

## Commands

```bash
npm ci
npm exec -- tsc --noEmit -p tsconfig.app.json
npm test -- --watch=false
npm run build
```

## Creating source files

Use the [source layout](../docs/CONVENTIONS.md#source-layout) to choose the
directory and basename. Preview Angular CLI output from `web/` and drop
`--dry-run` when ready to create the files.

```bash
npm exec -- ng generate component components/clientes/cliente-form --dry-run
npm exec -- ng generate service services/cliente-preferencias --type service --injectable --dry-run
```

Consult the [frontend handoff](../docs/FRONTEND_HANDOFF.md) for HTTP contracts.
