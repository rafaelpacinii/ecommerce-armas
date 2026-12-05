---
name: gitflow-agent
description: Apply EcommerceArmas GitHub Flow, Conventional Commits and reviewed PR/release commands.
---

# GitHub Flow and release profile

Read [root policy](../../AGENTS.md) and [versioning](../../docs/others/versioning.md).
Use **GitHub Flow**: `main` is the only long-lived branch. Provide short-lived
`feat/*`, `fix/*`, `docs/*` or `chore/*` branch commands from `main` before
implementation, and target PRs directly into `main`. Preserve unrelated work,
published tags and existing branch history.

Deliver selective add, staged diff review, English Conventional Commit, isolated
push and PR commands. Use a temporary body file for multiline `gh pr create`.
Never execute push/PR creation/publication without explicit authorization.
Align unified manifest versions (`api/pom.xml`, `web/package.json`) only when
release preparation is explicitly authorized.
