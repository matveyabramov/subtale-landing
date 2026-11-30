# SUBTALE — Sprint 01: static adaptive landing
Updated: 2026-11-29. User-approved scope. Deadline priority: static layouts for Figma import before motion and backend work.

## Source of truth
Figma section: https://www.figma.com/design/H4HI00uGY2UOxpcfHogUat/Subtale?node-id=587-2801
Use the seven existing frames below, in order (not older wireframe or alternate palette experiments). Read design context, metadata and screenshots via Figma MCP; use native HTML/CSS and actual assets, never use a full-frame screenshot as the page. Do not edit Figma source. Desktop frame dimensions are design references, not hardcoded viewport constraints.

| Section | Figma node | Reference size |
|---|---|---|
| 01 Hero — Cinematic Canvas / Blue Glass | 587:2802 | 1440 × 810 |
| 02 Scene Breakdown / Silver Scratch | 587:2842 | 1440 × 810 |
| 03 From Screen to Speech / Journey | 587:3040 | 1440 × 1609 |
| 04 Lifestyle | 587:2870 | 1440 × 810 |
| 05 Comparison / Contrast A | 587:2904 | 1440 × 810 |
| 06 FAQ | 587:2969 | 1440 × 925 |
| 07 End Credits / CTA & footer | 587:3021 | 1440 × 810 |

Frame links: use the section link above and replace node-id with the corresponding hyphenated ID. Copy all visible approved text and geometry from the live frames, not from historical docs. Figma is authoritative for static visuals; approved motion experiments are reference for future sprint, not the current visual layout.

## Execution order
1. Desktop M (1440 × 900 browser viewport): build all seven sections at root index.html. Follow Figma at 1440 width; the hero is a full first-screen composition, adapt its vertical spacing for 900px instead of stretching typography or art. Retain the screenshot-matched 1440×810 composition as a secondary check. Other sections are content-height, not forced to 100vh. No artificial gaps from Figma canvas.
2. Desktop S (1280 × 800): preserve desktop layout, adapt type, gutters, card sizes and collage positions; no horizontal overflow or overlapping H1/CTA.
3. Tablet (768 × 1024, proposed control viewport): design independently using the same visual language, restructure columns when needed; no tablet Figma mockup exists.
4. Mobile (390 × 844): design independently, prioritize H1 and signup; arrange hero features, scene and controls in a readable vertical flow; each Journey step followed by its associated mockup; retain comparison meaning in compact layout, no horizontal scrolling; adapt FAQ and footer pixel logo.
5. Export-ready check: open one responsive page at each viewport, capture full-page screenshots and fix visible discrepancies. User will import local page via browser extension into editable Figma layers. No extension setup or import assumed complete.

Complete each step in order and commit scoped changes to main. Do not stop after only one block or only a skeleton. Do not wait for motion or backend. Report limitations and unfinished assets explicitly. Use actual browser/Playwright checks where available; do not claim tests not run.

## Visual system (measured from current Figma)
- Hero #111111; dark blue glass #17224C with restrained transparency/blur; brand blue #012ED7; yellow #FED128; neutral grayscale cinematic photos, pixel cutouts, white H1, yellow signup. Use exact source fills where they differ.
- Main background #DCDCDC; footer #000000. White/neutral UI cards, dark Journey mockup column, silver textured scratch overlay, blue explanation CTA, yellow Sherlock highlight. Comparison graphite criteria / yellow Subtale / neutral other services; preserve the pixel check and minus glyphs.
- Inter: existing locally licensed variable font at wireframe/fonts/Inter-variable.ttf (reuse; keep OFL). Desktop H1 63px medium, H2 60px regular, Journey headings 40px, FAQ questions 30px, footer H2 80px, main copy 16px with 140% line height. Large headings 100% line height and -4% letter spacing. Treat these as measured desktop reference, not universal CSS sizes.
- Desktop margins around 20px; read exact Figma positions and radii. Use CSS grid/flex, clamp and responsive breakpoints rather than a 1440px absolute-positioned screenshot replica. Absolute positioning allowed for decorative hero collage only.
- FAQ Figma shows all answers expanded; preserve this as static default for export, optionally native details open. Scratch card stays in covered state; selection matches Figma. No requirement to make these fully interactive now.
- Footer pixel wordmark uses actual square geometry from Figma, not text approximations. Use editable CSS or SVG. Use actual HSE logo asset. Preserve credit and legal text; do not invent a privacy page.

## Responsive polish

The Hero fills the desktop viewport when the content fits. On tablet and mobile, the header is followed by the headline, feature cards and full-width CTA. The desktop collage positions frames using their dimensions and gutters. Tablet and mobile use two staggered lanes with set gaps. The CODA still is hidden below 640 px. The compact header contains the three navigation links from 480 px up. Below 480 px, the mobile menu starts closed and resets when the viewport crosses the breakpoint.

The tablet Journey places each step's text above its own full-width mockup. The player hint sits below the still at both smaller breakpoints. Tablet and mobile FAQ place the question mark beside the title and the expanded answers below it.

| Spacing in px | Desktop M | Desktop S | Tablet | Mobile |
|---|---:|---:|---:|---:|
| Between sections | 150 | 120 | 120 | 100 |
| Between Lifestyle and Comparison | 40 | 36 | 28 | 24 |
| Section heading group to content | 64 | 56 | 40 | 32 |
| Between Journey steps | 48 | 40 | 40 | 32 |
| Journey text to mockup | — | — | 24 | 24 |
| Heading to description | 20 | 20 | 16 | 12 |
| Card padding | 20 | 20 | 20 | 16 |
| Between related cards | 20 | 16 | 16 | 12 |

The values in `landing.css` are spacing targets. In particular, the more compact Hero cards and the controls inside the app mockups retain their local spacing. At the Hero and footer, content insets count toward the total inter-section gap.

Capture all four viewports from the same local URL after images and Inter load, with the mobile menu closed. Keep full-page screenshots in the ignored `screenshots/final-responsive/` directory. Browser QA checks the Hero frame bounds and menu states across viewport widths. The footer privacy label stays as text until a policy URL is approved.

## Implementation and capture
Plain HTML/CSS with minimal native JS only as needed. Existing Python HTTP server is sufficient; do not introduce React, Vite, GSAP or other build dependency just for this sprint. Reuse existing font; keep all editable copy in DOM, not canvas. Prefer SVG or CSS for static pixel graphics. Use real local images with aspect ratios and explicit dimensions, no remote hotlinks, no flattening full sections. Ensure all sections visible immediately; no scroll reveal, loading delays, transitions or hidden default content that break full-page capture. Avoid fixed/sticky overlays in capture; anchor links can work. CTA may link to footer or show a clearly demo-only form; no fake successful submission.

Acceptance:
- 7 sections in exact order, matching all approved copy; one H1, accessible semantic headings, visible focus, meaningful alt text (decorative media ignored).
- Four screenshots: 1440×900, 1280×800, 768×1024, 390×844; verify document width equals viewport, no horizontal scroll, unintended overlap, clipped text, broken images, console/resource errors. Check intermediate widths and 320px if easy.
- Compare 1440px full page and section screenshots against actual Figma, including fonts, spacing, images, pixel shapes, CTA alignment, row widths, comparison labels and footer credits.
- Desktop and mobile versions use one responsive DOM and stylesheet, no four disconnected pages.
- Preserve /wireframe unchanged. Do not enable or modify public deployment. Repo is public; do not commit unlicensed or unreviewed original film stills or private reference captures. See asset manifest. Document missing assets and use explicit local fallback for preview only; do not quietly substitute pictures.

## Deferred sprint
Motion: Hero magnetic attraction, color restoration, neighbor shift; Silver Scratch particles and keyboard reveal; Journey pixel assembly/hover and markers; Lifestyle + Comparison shared positive/negative pixel pattern, parallax and pixel check animation; FAQ accordion/question mark response; footer localized pixel repulsion; optional sound. Backend beta signup, legal/privacy review, full performance tuning and release after design delivery. Existing motion experiments remain unchanged.
