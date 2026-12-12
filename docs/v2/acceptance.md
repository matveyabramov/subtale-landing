# Acceptance checklist — Landing V2

## Scope and design
- [ ] Current branch `redesign-v2`, V1 main untouched, historical `/wireframe/` unchanged. Figma read-only.
- [ ] Nine sections, copy matches landing-specification; only authorized changes. No competitor logos/claims of unique market position.
- [ ] Current Figma assets and wordmark geometry, FAQ composition from 743:331, footer composition with the approved CTA and top inset. Original modular geometry intact. No decorative static pixel cutouts.
- [ ] Desktop 1440×900, 1280×800, 1440×810: hero includes nav, headline, description, CTAs, visual and benefits in first viewport when feasible; readable hierarchy. If viewport too small, natural scroll. Mobile 390×844, tablet 768×1024, intermediate widths: no clipping/overflow.
- [ ] Clean original media, appropriate crops, no baked-in UI/artefacts, correct scene-caption attribution or honest illustrative labels. No inaccessible content while media loads.
- [ ] No dev-only labels, no fake app progress, no fabricated AI or claims. Demonstrative statistics clearly labeled, not CEFR assessment. No fake real signup.

- [ ] V2 component preview demonstrates a new Wealthcore-inspired visual system, not copied V1/Figma buttons and cards; typography, primary/secondary buttons and states, navigation and product panels are coherent. Exact footer is exempt. First visual gate approved before rollout.

## Functional scenarios
- [ ] Hero anchors navigate, keyboard accessible. CTA honest local state, no personal data transfer.
- [ ] Scratch with mouse/touch and keyboard/button reveal; no accidental page freeze. Correct explanation and choice semantics. Demo hint never reveals answer.
- [x] Language difficulty expand/collapse, 6 indicators with readable labels.
- [x] Subtitle interactive term; English/Перевод/Контекст; save idempotent, close/Escape, focus correct. Hint disappears after interaction.
- [x] After-viewing cards next/back/swipe/keyboard, progress fixture filters unsafe explanations; test initial and partially viewed state; never expose future hint/hidden title/count. Mark missed/understood as intended.
- [x] Review: no rating buttons before reveal; identical visual weight after; score action changes demo state once, next card; no made-up actual SRS.
- [x] Three memory tabs correct images, subtitles, explanation, highlighted expression and collection; same sense hidden until recall, new and similar meanings explained without mandatory recall. Saving contexts no duplicates. Rapid tab switches do not leave stale content.
- [x] Local demo state consistency and reset path if needed; no backend implied. Clarify persisted vs session-only state.
- [x] FAQ six open answers in static and dynamic modes. Privacy policy not fabricated.

## Motion and performance
- [ ] One-time reveals, actual static final layout identical to intended; photo Pixel Dissolve on 06, same shared motif 01/04; no perpetual flash. No layout shifts caused by reveal.
- [ ] `prefers-reduced-motion` + `?static=1`: no decorative transition, all core content visible, controls usable; video poster. No JS content lock; fallback scratch explanation.
- [ ] Offscreen video/RAF paused, document visibility handled, audio muted, user pause for ongoing motion. Native scroll, no hijacking. Fast clicks cancel previous motion. Mobile fallback.
- [ ] Browser QA: Chromium at minimum; Safari/WebKit if available. No console errors, broken images, overflow. Keyboard navigation, focus-visible, escape, touch. Check contrast and tap targets. Record actual runs and missing checks.
- [ ] Screenshots at required sizes and key interaction states; locally ignored paths. Review before next stage. Push checked code to redesign-v2 automatically. No deployment or media publication.
