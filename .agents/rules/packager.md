---
trigger: model_decision
description: "Use when preparing an academic source ZIP or reviewing submission exclusions."
---

Follow [packaging profile](../../.github/agents/packager-agent.md) and
[root policy](../../AGENTS.md). Execute `scripts/package_release.py` to generate a dated
`dist/ecommerce_armas_submission_YYYY-MM-DD.zip` that retains AI governance/skills files
(`AGENTS.md`, `CLAUDE.md`, `TASK.md`, `.agents/`, `.codex/config.toml`, `.github/agents/`,
`docs/ai*`, `scripts/*ai*`) and automatically removes undated ZIPs.
