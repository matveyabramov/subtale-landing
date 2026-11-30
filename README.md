# SUBTALE — Landing
Single repository for the approved landing and its historical HTML wireframe.

## Current sprint — Motion & Interaction
Read [AGENTS.md](AGENTS.md), [CODEX_TASK.md](CODEX_TASK.md), [motion sprint](docs/motion-sprint.md), [source excerpts](docs/motion-reference-code.md) and [asset manifest](docs/asset-manifest.md).
- Existing responsive baseline: Desktop M 1440×900, Desktop S 1280×800, Tablet 768×1024, Mobile 390×844.
- Seven approved high-fidelity frames: https://www.figma.com/design/H4HI00uGY2UOxpcfHogUat/Subtale?node-id=587-2801
- Root index.html contains all seven sections; /wireframe/ remains historical.
- Implement motion on top of current responsive design. Preserve a static export mode (?static=1) as specified; this is planned until Codex completes the sprint.
- Original HTML experiments are optional local references under ignored references/motion-prototypes/. Tracked source excerpts exclude embedded media. Backend, real signup, sound and publishing deferred.

## Local preview
Run from the root:
```bash
python3 -m http.server 8000 --bind 127.0.0.1
```
Open http://127.0.0.1:8000/. The page uses local Inter under wireframe/fonts/ and no build step. A fresh checkout needs local-only media in the asset manifest.

Existing responsive layout specifications: [static sprint](docs/static-sprint.md#responsive-polish). Baseline captures are local under screenshots/final-responsive/.

## Publication
Educational product concept, not released. Repository currently public. Do not commit unreviewed media, private reference exports or secrets, and do not deploy without explicit approval. Keep claim distinctions and do not invent functionality.
