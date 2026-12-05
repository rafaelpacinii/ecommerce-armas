---
trigger: manual
description: "Route GitHub Flow and release tasks to the canonical repository policy."
---

Use [root GitHub Flow/delivery policy](../../AGENTS.md) and
[versioning](../../docs/others/versioning.md). All short-lived feature/fix branches
are created from `main` and merged back into `main` via Pull Request.
Provide branch commands before implementation; commit and push are separate.
This adapter does not authorize publishing or duplicate the full delivery checklist.
