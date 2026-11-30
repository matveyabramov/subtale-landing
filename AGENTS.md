# SUBTALE landing — instructions for Codex
Updated 2026-11-30. User authorized motion and interaction implementation for all seven sections in one autonomous sprint.

## Active task
- Read README.md, CODEX_TASK.md, docs/motion-sprint.md, docs/motion-reference-code.md and docs/asset-manifest.md first. docs/static-sprint.md is historical layout reference; its motion prohibition is superseded. Current root index.html, landing.css and navigation.js are the approved responsive baseline.
- Implement all stages of motion-sprint.md sequentially, with verified commits to main after each substantial milestone. No need for intermediate approval. Preserve existing layout, spacing, colors, approved copy, assets and pixel geometry; no redesign.
- Figma section 587:2801 remains source for original visual geometry, current responsive code for adapted layouts, six HTML prototypes for behavior. Use tracked source excerpts if full local references absent.
- Maintain one plain HTML/CSS/JS page, native solutions first. No additional dependencies without necessity. Preserve /wireframe unchanged. Do not edit Figma source.
- Unify signup buttons at Inter Medium 500 in shared .signup. Secondary explanation remains 400. Provide static export mode ?static=1, reduced-motion and JS-free fallbacks.
- No signup backend, real data collection, invented outcomes, sound, publishing, or deployment. No fake success. Keep comparison qualification note.
- Repository PUBLIC: do not commit unreviewed copyrighted stills, original private media, embedded reference captures, credentials or expiring URLs. Local-only assets and full prototype files stay ignored. Preserve existing user work; reconcile remote changes, never force push. Work directly in main, scoped commits.

## Quality gates
- Inspect browser screenshots at 1440×900, 1280×800, 768×1024, 390×844 and intermediate widths. Check all interactions and no overlap while motion is active. Verify keyboard, touch, reduced motion, static mode, no broken images/errors, no infinite idle animation loops. Report actual test results and limitations honestly.
- Keep semantic headings, focus visibility, readable mobile content and accessible controls. No scroll hijacking or JS-dependent hidden content.
- Report files touched, commits, exact local launch command and evidence paths.

## Skills
Use existing project skills only if relevant. Ponytail for minimal implementation; Context7 if library docs needed; Playwright for browser QA. Serega-gentle optionally for restrained title reveal after core effects; no sound in this sprint. Do not rewrite approved copy or spend time installing optional tooling.
