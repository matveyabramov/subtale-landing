# SUBTALE — Landing
Single repository for the approved landing and its historical HTML wireframe.

## Current sprint — Motion & Interaction
Read [AGENTS.md](AGENTS.md), [CODEX_TASK.md](CODEX_TASK.md), [motion sprint](docs/motion-sprint.md), [source excerpts](docs/motion-reference-code.md) and [asset manifest](docs/asset-manifest.md).
- Existing responsive baseline: Desktop M 1440×900, Desktop S 1280×800, Tablet 768×1024, Mobile 390×844.
- Seven approved high-fidelity frames: https://www.figma.com/design/H4HI00uGY2UOxpcfHogUat/Subtale?node-id=587-2801
- Root index.html contains all seven sections; /wireframe/ remains historical.
- The responsive landing includes Magnetic Cinema, Silver Scratch, Journey pixel assembly, the linked Lifestyle and Comparison patterns, the FAQ accordion, and the repelling footer wordmark.
- Original HTML experiments are optional local references under ignored references/motion-prototypes/. Tracked source excerpts exclude embedded media. Backend, real signup, sound and publishing deferred.

## Local preview
Run from the root:
```bash
python3 -m http.server 8000 --bind 127.0.0.1
```
Open [the interactive landing](http://127.0.0.1:8000/) or [the static export view](http://127.0.0.1:8000/?static=1). The export view keeps the original SVGs, opens all FAQ answers, and leaves the foil and mobile menu closed. Reduced motion keeps the normal controls available and skips decorative animation. The beta CTA leads to the footer, where the signup control is unavailable pending a signup flow.

The page uses local Inter under `wireframe/fonts/` and requires no build step. A fresh checkout needs the local-only media in the asset manifest. [Responsive layout specifications](docs/static-sprint.md#responsive-polish) and [motion verification](docs/motion-sprint.md#implementation-status) describe the two views. The baseline captures are in `screenshots/final-responsive/`, and the motion captures are in `screenshots/motion/`. Both directories stay local.

## Publication
Educational product concept, not released. Repository currently public. Do not commit unreviewed media, private reference exports or secrets, and do not deploy without explicit approval. Keep claim distinctions and do not invent functionality.
