# SUBTALE landing — instructions for Codex
Updated 2026-11-29. The user has approved the high-fidelity desktop design and explicitly authorized final landing implementation.

## Current task
- Read README.md, CODEX_TASK.md, docs/static-sprint.md and docs/asset-manifest.md first.
- This sprint is static responsive design for rapid Figma import. Execute Desktop M → Desktop S → Tablet → Mobile → screenshot/QA.
- Source of truth: the seven current Figma frames in docs/static-sprint.md. Older nine-block structure, previous wireframe tasks and copy audit are historical, not instructions for this sprint. No new copy approval needed for already approved Figma copy.
- Implement the final landing at repository root; preserve /wireframe/ unchanged. Keep one responsive HTML page, simple CSS and minimal JS. No new dependencies unless truly required.
- Do not implement motion, backend signup, sound, deployment or new product features in this sprint. All content must be visible in a static capture. No full-frame raster screenshots as implementation. Use actual assets, SVG/CSS and editable DOM text.
- Preserve all approved copy, visual hierarchy, seven-block order, brand tokens, exact pixel geometry and photographs. Do not fabricate testimonials, prices, dates, integrations, metrics, educational outcomes or successful submissions.
- Fair comparison: Subtale functionality is planned, dashes indicate not confirmed in studied alternatives, not proved absent. Preserve the Figma note.
- Repository is currently PUBLIC. Do not commit unreviewed copyrighted stills, original private media, reference captures, credentials or expiring Figma asset URLs. Use ignored local media path documented in asset manifest. Do not enable/change GitHub Pages or other deployment without explicit approval.
- Branch policy: work directly in main, small descriptive commits, push after each verified milestone. No new branches or PR unless requested. If remote changed, reconcile safely; never force push.

## Quality gates
- Inspect actual screenshots via browser at 1440×900, 1280×800, 768×1024, 390×844. Check 1440×810 against Figma. Fix overflow, missing assets, clipping, typography and visual deviations. Report results honestly and list blockers.
- Keep one H1, accessible semantics, focus visibility and legible mobile layouts. No animation that blocks export.
- Report files touched, commits, exact local launch command and screenshot paths.

## Skills
Existing project-scoped skills .agents/skills/russian-editorial/, .agents/skills/sasha/, .agents/skills/humanizer-ru/ are retained. Use them only for explicitly required edits; don't rewrite approved copy. Prefer Figma MCP for live source, native browser capabilities, and Playwright QA. Ponytail/Context7/other optional skills only if available and genuinely useful; do not delay static implementation to install them.
