# EcommerceArmas Web (`web/`)

Angular 22.2 standalone SPA with Angular Material 22.2, Signals, Reactive Forms, Stripe.js integration readiness, and Nginx reverse proxy for production VPS deployment.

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

Consult [FRONTEND_HANDOFF.md](../docs/FRONTEND_HANDOFF.md) and [CONVENTIONS.md](../docs/CONVENTIONS.md) before adding screens.
