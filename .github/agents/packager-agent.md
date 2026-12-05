# Packager Agent Profile

Follow [AGENTS.md](../../AGENTS.md) and [DEPLOY_VPS_LOCAL.md](../../docs/DEPLOY_VPS_LOCAL.md).
Run `python3 scripts/package_release.py` to build `dist/ecommerce_armas_submission_YYYY-MM-DD.zip` (`<= 2,000,000` bytes), excluding `.git`, `node_modules`, `target`, `.env*`, `.secrets`, and `backups`.
