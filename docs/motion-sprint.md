# SUBTALE — Motion & Interaction Sprint
Active sprint, 2026-11-30. User requests all approved interactions and motion in one autonomous Codex run, with Extra High reasoning and incremental verified commits. The static responsive layouts already exist. Do not redesign them.

## 00 Foundation and button system
- Move Inter Medium (font-weight: 500) from .signup-hero to shared .signup; both signup CTAs use the same type weight, tracking, interaction and icon geometry. Preserve yellow hero and white footer variants and their responsive sizes. Secondary .show-explanation remains Regular (400).
- Preserve current seven sections, spacing, responsive header/menu, no-overlap collage, current copy and Figma geometry. Use current root HTML/CSS and tracked SVGs, not the old wireframe or prototype layouts.
- One responsive page, plain HTML/CSS/native JS. Organize motion by section, no framework or dependency unless essential.
- Introduce static export mode ?static=1: unchanged pre-motion composition, all FAQ answers open, scratch covered as in Figma, no animation/particles/transforms, static original logo SVG, closed mobile menu. Keep content readable if JS unavailable. For reduced-motion users remove decorative motion but retain functional interactions; this is not the same as static export mode.
- CSS motion tokens: fast 150–250ms, normal 250–500ms, assembly 400–700ms, pattern 800–1300ms; source timings take precedence. No global hiding of content awaiting JS. Only animate decoration on entry, use transform/opacity where possible.
- Keep existing navigation.js behavior and accessible focus. Add small arrow hover/focus motion (diagonal shift inside clipped icon area, ~200ms) to both signup CTAs, and subtle mobile burger open/close transition. Do not invent a successful signup. Hero still links to beta section; footer may show a clearly demo-only dialog explaining that registration is not connected, no real data collection or fake confirmation. Backend, analytics, real signup, sound and deployment are out of scope.

## 01 Hero — Magnetic Cinema
Reference: subtale-hero-dark-cinema-studies.html, variant A / Blue Glass only. No palette switcher, force slider, file chooser, reset toolbar or prototype debug controls.
- Preserve current .collage-still geometry and layout lanes at every breakpoint. Use local static PNGs and matching original-color JPEGs listed in asset manifest. Do not tint photos blue; default remains exactly the current grayscale treatment.
- Fine pointer only: use Pointer Events and rAF interpolation toward cursor, return natural color on hovered frame, slightly dim other frames, subtly shift adjacent images away. Keep original pixel cutouts; one corner pixel briefly turns brand blue, corner cells offset subtly.
- Source interpolation .13 per frame; original maximum force 32px, active scale 1.025, cursor displacement .36, neighbor force .62. These are source reference values, NOT unconditional targets. Current no-overlap layout is a hard constraint. Measure actual untransformed frame positions in viewport coordinates including nested lanes, clamp transform AND scale to safe available gaps; check all visible transformed bounding boxes while animation is active. If insufficient space, reduce translation/scale, move image content inside fixed tile or disable neighbor movement locally. Preserve stable gaps; no photo overlap even at hover, resize, or transition. No z-index cover of content. Hover must not interfere with CTA, nav, cards, text. Reset on exit, resize, pointer cancellation, media change or visibility loss. Stop rAF when settled.
- No magnetic effects on touch/coarse pointer or reduced motion; no fake tap hover that interferes with scrolling.

## 02 Scene Breakdown — Silver Scratch
Reference: subtale-scene-breakdown-v4.html. One existing scene only; no tabs or saved list.
- Replace .choices static li states with accessible native radio controls (optional choice, initially none in normal mode; match current pre-motion selection in static mode). Enable .show-explanation. Preserve current blue button and actual scene visual.
- Explanation content from prototype: label “Ирония и культурная отсылка”; title «Ну конечно, Шерлок»; body “Друг сравнивает Сэма с Шерлоком Холмсом. Крошки и так выдали, кто съел торт, поэтому он иронично хвалит очевидную догадку.”; conclusion “Это дружеская подколка, а не восхищение.”
- Actual explanation is semantic HTML behind silver foil. Canvas overlay only for scratch: keep realistic grey silver gradient and seeded fine grain, square erasing cells 12px narrow / 15px wide, brush radius 2.4 cells, DPR cap 2. Interpolate pointer paths to avoid gaps. Mouse hover scratching as in prototype, touch drag with pointer capture only on foil, normal scrolling outside. Reveal automatically once >54% cells erased, or instantly via the accessible button with no selection required. Avoid accidental text selection or scroll trapping.
- Pixel flecks ~480ms, max ~55 concurrent, clear particles and stop when revealed. Feedback only once revealed; correct answer is the second radio. If selected correctly: “Верно — это ирония.” Otherwise: “Здесь герой говорит с иронией, а не восхищается.” Use aria-live for feedback, expanded state, hide unrevealed content from assistive tech, accessible button to bypass scratch. After reveal button becomes “Попробовать ещё раз”; reset restores coverage and clears selection. Preserve progress when resizing (prototype resets on resize: improve it). No layout jump; allow actual text enough space. Reduced motion keeps functional reveal without decorative flecks. Static mode uses original foil SVG, not canvas.

## 03 Journey — Pixel Language
Reference: subtale-journey-pixel-v2.html. Preserve three stages, mobile/tablet vertical flow, desktop split and current mockups.
- Use tracked original pixel geometry from journey-dialogue.svg, journey-bookmark.svg and remaining existing graphics; inline SVG or create individual cell elements from the tracked assets, not unrelated generic icons.
- Trigger once per .journey-step with IntersectionObserver threshold .18 (adjust if very tall mobile step cannot reach threshold; use visible marker/heading sentinel). Assemble icon cells over .24s + 18ms stagger. UI markers and timeline marker scale from .5 to 1 and opacity .15 to 1 over .4s, .12s start delay. Expression card pixel-corner reveal .5s. Existing text and mockup remain visible; only decoration animated.
- Existing pixel corners on mockups/images respond with subtle transform ~.4s; preserve exact shapes and photo crops. No fake player, real video, new product controls or navigation. Mockups are illustrations; do not make them look like working media playback. Touch/reduced-motion fallback settles in static state.

## 04 Lifestyle & 05 Comparison — linked Negative to Positive
Reference: subtale-comparison-pixel-motion-v2.html (not the older scroll-progress experiment).
- Use exact geometry in lifestyle-pixels.svg and comparison-pixels.svg; these patterns share cell coordinates. Inline/extract the actual square geometry into animatable SVG, preserve viewBox and current responsive size. The prototype coordinate matrix is documented in docs/motion-reference-code.md, but final tracked SVGs override old pattern if different.
- Grey negative squares travel up from below the image into final cutout positions, black positive squares assemble in next block, both coherent waves. Trigger on pattern itself entering viewport (~18% visible), not section top and not old scroll progress that finishes before user sees it. One-shot, solid square edges (not round particles). No extra gap between related sections. End state must match original assets exactly.
- Lifestyle photo modest parallax ~16px total (±8px) with sufficient overscan; clip inside existing shot. Throttle to rAF and only while in viewport; disable with reduced motion/static mode.
- Comparison row glyphs assemble from original SVG pixel cells: 420ms per square + 16ms stagger, slight upward 4px motion; row observer threshold .35. Preserve black criterion column, yellow Subtale column, neutral alternatives, final two highlighted checkmarks, minus symbols, accessible text/alt and comparison note. No simulated product availability, no animated layout changes. No debug replay button on production page.

## 06 FAQ — Responsive Question Mark
Reference: subtale-faq-experiment.html. Preserve current question mark size/position, exact four questions and answers.
- Build accessible accordion in existing .faq-items; native buttons inside headings or equivalent semantic details. Normal mode: first open by default, maximum one open at once; can close current. This initial-state choice is proposed implementation default. Static mode all answers expanded matching Figma. No-JS all answers readable.
- Smooth panel expansion/collapse ~270ms; correct aria-expanded/aria-controls and hidden content handling; keyboard Enter/Space, optional ArrowUp/Down/Home/End navigation (as prototype). No unexpected scroll or focus loss.
- Inline original faq-pixels.svg or preserve exact cell positions from it. On toggle, locally displace pixels (including original yellow and grey accents) then return, ~460ms, stagger ~15ms, peak ~42%; no permanent distortion. Reduced motion skips decorative shift and panel animation while accordion works.

## 07 Footer — Pixel Repulsion
Reference: subtale-pixel-logo-footer.html. Use current assets/graphics/subtale-wordmark.svg exact square positions, dimensions and gaps, NOT the prototype's font-rasterized logo.
- Pointer approaches a local region, squares repel away, spring back with friction. Source values: radius 88 CSS px at reference size, repel 1.8, spring .09, friction .84, dynamic size/alpha very subtle. Scale radius and amplitude responsibly for viewport. Use inline SVG transforms or canvas generated from exact vector cell geometry, static SVG remains fallback. Keep accessible wordmark name, bounding box, footer credits and CTA. No permanent deformation or global movement.
- Fine pointer only, no touch scroll interception. Stop rAF when idle or offscreen, DPR capped if canvas, handle resize/visibility; reset to exact positions, no repeated global rerender. Static/reduced motion uses original wordmark.

## 08 Motion polish
- Optional gentle text reveal inspired by serega-gentle only after all seven approved mechanics are in place: restrained one-shot title reveal, no blur, no long stagger or layout shifts, respect reduced motion, keep hero H1 immediately readable. If excessive, omit and report. Do not add emotional reveal, artificial loading, custom scroll hijacking, cursor replacement, auto-playing audio, scroll-jacking or additional effects not specified.
- Smooth microinteractions for links/CTA, radio focus and menu only; preserve brand. No new copy beyond necessary accessible labels/demo/feedback.
- If local prototype pack exists, open all six and compare behavior side by side. If absent, use docs/motion-reference-code.md + this spec + actual landing markup/assets; do not wait for missing optional archive or fabricate having run it.

## QA and delivery
Work through stages 00–08 in one autonomous session. After each substantial working section run targeted checks, commit and push to main; preserve local user edits, never force-push. Keep each milestone independently functional. Do not stop after hero. If limit/blocker, save verified work and report what remains.
- Baseline screenshots before editing, compare final ?static=1 full-page at 1440×900,1280×800,768×1024,390×844; compare 1440×810 hero if needed. No regressions in current spacing, responsive sequence, header or Figma palette; approved Medium CTA is deliberate difference.
- Browser QA normal and reduced-motion: no horizontal overflow at main and intermediate widths including 320,375,430,480,600,820,1024,1100,1366,1600,1920; no console errors, broken assets, hidden content. Playwright Chromium and WebKit if installed; real Safari only if available, don't claim Safari from WebKit.
- Test hero collision checks at rest AND during motion, repeated pointer move, resize, return to origin, scroll. Test scratch mouse/touch, skip, both answers and no answer, auto reveal threshold, reset and resize retention, keyboard. Test menu open/close, nav anchors, accordion focus/keyboard, exact original glyph/wordmark end states, pattern entry visibility, reduced motion and static export. Capture videos or sequential screenshots for significant motion if tooling permits; do not claim visual inspection without doing it.
- Validate rAF loops settle when idle, stop out of view, no leaks on resize, avoid layout reads per frame, no unexpected CLS. Report actual measured metrics only. Keep images and screenshots ignored. No deployment, no privacy/legal claims or backend. Preserve /wireframe and Figma originals.
- Deliver local URL normal and ?static=1, files, commits, actual test results, visual evidence paths, known limitations and any deliberate deviation. Update README and mark motion stage status only after verification.

## Implementation status

The root landing implements all seven section interactions with native JavaScript. Section modules are in `motion/`, with shared styling in `motion.css`. The footer signup control stays unavailable. The optional headline reveal was omitted.

| Area | Verified behavior |
|---|---|
| Buttons and navigation | Both signup labels use Inter Medium. Arrow and menu transitions respect reduced motion. Mobile links leave the tab order as the menu closes. |
| Hero | Original color JPEGs load on hover. Motion stays inside measured clearances. Pointer exit, scroll, resize, and preference changes reset the photos. |
| Scene | The original textured foil is drawn onto a canvas for square erasure. Optional native choices, mouse and touch scratching, keyboard reveal, feedback, replay and resize retention are available. |
| Journey, Lifestyle, Comparison | Original pixel artwork assembles on entry. The Lifestyle photo returns to its default crop offscreen. Glyphs keep their accessible labels. |
| FAQ | The first answer starts open in the interactive view. The questions support keyboard activation and navigation. Each toggle triggers the original question mark's pixels. |
| Footer | Pointer effects use the 321 cells in the original SVG. Springs settle at rest and scroll resets the wordmark. |

Capture `?static=1` for Figma import. The four export captures have the same page heights as the responsive baselines. The CTA treatment is the intended visual difference. Playwright ran in Chromium across the target and intermediate sizes, with reduced-motion and scripting-disabled checks. The motion and export screenshots are local.
