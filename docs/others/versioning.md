# EcommerceArmas versioning & GitHub Flow policy

EcommerceArmas uses **GitHub Flow** with a single long-lived branch (`main`) and one
unified version across the API, SPA and source release following
[Semantic Versioning 2.0.0](https://semver.org/). Published tags are immutable.
The initial baseline is `v1.0.0`.

| Component | When to increment | Example after 1.0.0 |
| --- | --- | --- |
| MAJOR | Incompatible public API, persisted/domain contract or documented supported behavior requiring consumer migration | 2.0.0 |
| MINOR | New functionality that preserves existing contracts and supported flows | 1.1.0 |
| PATCH | Compatible correction of incorrect behavior, without adding functionality | 1.0.1 |

## GitHub Flow Workflow

1. Keep `main` always deployable and passing CI (`api/`, `web/`, governance and VPS config).
2. For every new task, create a short-lived branch directly from `main`:
   - `feat/<short-slug>` for new capabilities (MINOR)
   - `fix/<short-slug>` for bugfixes (PATCH)
   - `docs/<short-slug>` or `chore/<short-slug>` for documentation/tooling updates
3. Commit with English Conventional Commits, run scoped verification (`ai_checks.py verify`)
   and sync local VPS containers (`sh deploy/scripts/sync-vps.sh auto`).
4. Open a Pull Request targeting `main` with verification evidence; merge into `main`
   after review and passing checks, then delete the merged short-lived branch.
5. Tag releases with annotated SemVer tags (`vMAJOR.MINOR.PATCH`) directly on `main`
   only when explicitly authorized by the user, aligning `api/pom.xml` and `web/package.json`.
