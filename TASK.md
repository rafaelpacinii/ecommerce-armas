# Active task — Dark Tactical Design, 14 SVG Wireframes, Media Pipeline & Parallel Frontend (2026-12-05)

## Objective and scope

Execute the approved 5-phase Design-First plan in GitHub Flow (`main` + `feat/*`)
across **Antigravity** and **Codex**:
- Aesthetic: Dark Tactical / Obsidian (`#090c10`), Gunmetal (`#171e2a`), Stage (`#1d2635`), Brushed Brass (`#d4a853`).
- Behavioral & layout references: **Serko.ai** + **Framer** (Home scrollytelling & spotlight Bento), **Nexus Cellular** (technical catalog + `Grid`/`Spec List` toggle), **Linear/Vercel** (Admin Command Center & Split-Pane Armorer desk).

- [x] Phase 1: Deliver 18 calibrated Gemini/ChatGPT prompts, create `tmp-raw-images/`, `scripts/optimize_media.py` (ImageMagick WebP `< 2 MB` budget) and 5 vector brand SVGs (`web/public/images/marcas/*.svg`).
- [x] Phase 2: Generate and XML-validate 14 architectural SVG wireframes (`1440 px`) in `docs/ui-wireframes/00..13-*.svg` before writing application code.
- [ ] Gate 1 (User): Approve SVG wireframes and drop generated raw images into `tmp-raw-images/` for `.webp` conversion.
- [ ] Phase 3 (Antigravity): Implement 6 complementary API endpoints + `V5` seed (`CZ-SHADOW2-9MM`, images, demo CAC customer) + freeze the domain models and `FRONTEND_HANDOFF.md`.
- [ ] Phase 4A (Antigravity): Implement CSS tokens, core services/guards, `/checkout`, `/pedidos/:id/pagamento` (Stripe + Simulator), `/meus-pedidos/:id` (2-stage dossier) & `/admin/pedidos/:id` (Armorer desk).
- [ ] Phase 4B & 4C (Codex in parallel): Implement Storefront/Customer Portal (`4B`) and Admin 3NF CRUDs (`4C`).
- [ ] Phase 5: End-to-end verification, `sh deploy/scripts/sync-vps.sh all`, and `< 2 MB` release archive.

## Operational follow-up

- [ ] Activate real SMTP relay credentials and email-login JWT provider in the existing local realm when ready.

## Verification

See the [verification history](docs/verification-history.md) for completed work,
historical checks and the modeling audit.

## PR #3 governance correction

- [x] Archived completed work and kept open tasks in this file.
- [x] Passed the governance check and all 14 Python tests. Built the submission
  archive under 2 MB and verified its documentation links after extraction.
